import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpCode,
  Inject,
  Ip,
  NotFoundException,
  Param,
  Post,
  UnauthorizedException,
  type OnApplicationShutdown,
} from "@nestjs/common";
import {
  createHmac,
  randomBytes,
  randomInt,
  randomUUID,
  timingSafeEqual,
} from "node:crypto";
import nodemailer from "nodemailer";
import type {
  GuestChallengeReceipt,
  GuestCredential,
  VerifiedGuestIdentity,
} from "../../../libs/contracts";
import { Pool, type PoolClient } from "pg";

export const GUEST = Symbol("guest");
export const liveProofSql =
  "SELECT proof FROM guest_auth.challenges WHERE tenant=$1 AND id=$2 AND destination_key=$3 AND proof IS NOT NULL AND attempts < 5 AND expires_at > $4 FOR UPDATE";
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const email =
  /^[a-z0-9][a-z0-9.!#$%&'*+/=?^_`{|}~-]*@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i;

export function guestConfiguration(env: NodeJS.ProcessEnv) {
  if (!env.GUEST_DATABASE_URL) return undefined;
  const url = new URL(env.GUEST_DATABASE_URL);
  if (
    !["postgres:", "postgresql:"].includes(url.protocol) ||
    !["127.0.0.1", "localhost", "[::1]"].includes(url.hostname) ||
    url.username !== "slot_guest" ||
    !env.GUEST_TENANT_ID ||
    !uuid.test(env.GUEST_TENANT_ID) ||
    !/^[0-9a-f]{64}$/i.test(env.GUEST_HMAC_KEY ?? "") ||
    env.GUEST_LOCAL_SMTP !== "true" ||
    !["127.0.0.1", "localhost", "::1"].includes(env.API_HOST ?? "127.0.0.1")
  ) {
    throw new Error(
      "Guest email verification requires explicit isolated local settings",
    );
  }
  const smtpPort = Number(env.GUEST_SMTP_PORT ?? 1025);
  if (!Number.isInteger(smtpPort) || smtpPort < 1 || smtpPort > 65535)
    throw new Error("Invalid SMTP port");
  return {
    database: url.href,
    key: Buffer.from(env.GUEST_HMAC_KEY!, "hex"),
    tenant: env.GUEST_TENANT_ID.toLowerCase(),
    smtpPort,
  };
}

export function smtpSender(port: number) {
  const transport = nodemailer.createTransport({
    host: "127.0.0.1",
    port,
    secure: false,
    ignoreTLS: true,
    connectionTimeout: 800,
    greetingTimeout: 800,
    socketTimeout: 1200,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
  return async (destination: string, code: string) => {
    let deadline: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([
        transport.sendMail({
          from: "verification@slotbooking.invalid",
          to: destination,
          subject: "Your Slot Booking verification code",
          text: `Your verification code is ${code}. It expires in five minutes.`,
        }),
        new Promise<never>((_, reject) => {
          deadline = setTimeout(
            () => reject(new Error("SMTP outcome uncertain")),
            2200,
          );
        }),
      ]);
    } finally {
      clearTimeout(deadline);
    }
  };
}

export class GuestService implements OnApplicationShutdown {
  private readonly pool: Pool;
  private readonly cleanupTimer: NodeJS.Timeout;
  private cleanupWork?: Promise<void>;

  constructor(
    private readonly settings: NonNullable<
      ReturnType<typeof guestConfiguration>
    >,
    private readonly send = smtpSender(settings.smtpPort),
  ) {
    this.pool = new Pool({
      connectionString: settings.database,
      max: 6,
      connectionTimeoutMillis: 800,
      statement_timeout: 1500,
      idle_in_transaction_session_timeout: 3000,
    });
    this.pool.on("error", () => {});
    this.cleanupTimer = setInterval(() => {
      this.cleanupWork ??= this.cleanup()
        .catch(() => {
          console.error(JSON.stringify({ event: "guest_cleanup_unavailable" }));
        })
        .finally(() => {
          this.cleanupWork = undefined;
        });
    }, 30000);
    this.cleanupTimer.unref();
  }

  async onApplicationShutdown() {
    clearInterval(this.cleanupTimer);
    await this.cleanupWork;
    await this.pool.end();
  }

  async ready() {
    try {
      await this.pool.query("SELECT 1 FROM guest_auth.challenges LIMIT 1");
      return true;
    } catch {
      return false;
    }
  }

  async cleanup() {
    await this.pool.query(
      "DELETE FROM guest_auth.challenges WHERE expires_at <= clock_timestamp()",
    );
    await this.pool.query(
      "DELETE FROM guest_auth.sessions WHERE expires_at <= clock_timestamp()",
    );
    await this.pool.query(
      "DELETE FROM guest_auth.events WHERE happened_at <= clock_timestamp() - interval '5 minutes'",
    );
  }

  private hmac(...parts: string[]) {
    return createHmac("sha256", this.settings.key)
      .update(JSON.stringify(parts))
      .digest();
  }

  private async transaction<T>(
    work: (db: PoolClient, now: Date) => Promise<T>,
  ): Promise<T> {
    const db = await this.pool.connect();
    let discard = false;
    try {
      await db.query("BEGIN");
      // One explicit serialization domain for this isolated local implementation.
      // Keep delivery out of the transaction. Distributed admission remains deferred.
      await db.query("SELECT pg_advisory_xact_lock(708119)");
      const time = await db.query<{ now: Date }>(
        "SELECT date_trunc('milliseconds', clock_timestamp()) AS now",
      );
      const result = await work(db, time.rows[0]!.now);
      await db.query("COMMIT");
      return result;
    } catch (error) {
      try {
        await db.query("ROLLBACK");
      } catch {
        discard = true;
      }
      throw error;
    } finally {
      db.release(discard);
    }
  }

  private async admit(
    db: PoolClient,
    now: Date,
    scopes: [string, number, number?][],
  ) {
    const scopeKeys = scopes.map(([scope]) => scope);
    const result = await db.query<{
      scope: string;
      count: number;
      latest: Date;
    }>(
      `SELECT scope, count(*)::int AS count, max(happened_at) AS latest
       FROM guest_auth.events
       WHERE scope = ANY($1::text[]) AND happened_at > $2::timestamptz - interval '5 minutes'
       GROUP BY scope`,
      [scopeKeys, now],
    );
    const windows = new Map(result.rows.map((row) => [row.scope, row]));
    for (const [scope, limit, spacing] of scopes) {
      const window = windows.get(scope);
      if (
        window &&
        (window.count >= limit ||
          (spacing && now.getTime() - window.latest.getTime() < spacing))
      )
        return false;
    }
    await db.query(
      "INSERT INTO guest_auth.events SELECT unnest($1::text[]), $2",
      [scopeKeys, now],
    );
    return true;
  }

  assertTenant(value: string) {
    if (value !== this.settings.tenant) throw new NotFoundException();
  }

  async request(
    tenant: string,
    destination: string,
    ip: string,
    previous?: string,
  ): Promise<GuestChallengeReceipt> {
    this.assertTenant(tenant);
    const id = randomUUID();
    const code = String(randomInt(1000000)).padStart(6, "0");
    const dest = this.hmac("destination", destination);
    const destScope = "send:" + dest.toString("hex");
    const { expires, accepted } = await this.transaction(async (db, now) => {
      const expires = new Date(now.getTime() + 300000);
      if (
        !(await this.admit(db, now, [
          ["send:global", 300],
          ["send:tenant:" + tenant, 150],
          ["send:ip:" + this.hmac("ip", ip).toString("hex"), 20],
        ]))
      ) {
        return { expires, accepted: false };
      }
      if (previous) {
        const latest = await db.query<{ id: string }>(
          "SELECT id FROM guest_auth.challenges WHERE tenant=$1 AND destination_key=$2 ORDER BY created_at DESC LIMIT 1",
          [tenant, dest],
        );
        if (latest.rows[0]?.id !== previous)
          return { expires, accepted: false };
      }
      if (!(await this.admit(db, now, [[destScope, 3, 60000]])))
        return { expires, accepted: false };
      await db.query(
        "UPDATE guest_auth.challenges SET proof=NULL WHERE tenant=$1 AND destination_key=$2 AND proof IS NOT NULL",
        [tenant, dest],
      );
      await db.query(
        "INSERT INTO guest_auth.challenges (id,tenant,destination_key,proof,created_at,expires_at) VALUES ($1,$2,$3,$4,$5,$6)",
        [
          id,
          tenant,
          dest,
          this.hmac("otp", tenant, id, dest.toString("hex"), code),
          now,
          expires,
        ],
      );
      return { expires, accepted: true };
    });
    if (accepted) {
      try {
        await this.send(destination, code);
      } catch {
        // Delivery may already have happened. Keep the challenge and rate charge.
        console.error(JSON.stringify({ event: "guest_delivery_unconfirmed" }));
      }
    }
    return {
      challengeId: id,
      expiresAt: expires.toISOString(),
      resendAfterSeconds: 60,
    };
  }

  async verify(
    tenant: string,
    destination: string,
    id: string,
    code: string,
    ip: string,
  ): Promise<GuestCredential> {
    this.assertTenant(tenant);
    const dest = this.hmac("destination", destination);
    const result = await this.transaction(async (db, now) => {
      if (
        !(await this.admit(db, now, [
          ["verify:global", 500],
          ["verify:tenant:" + tenant, 250],
          ["verify:ip:" + this.hmac("ip", ip).toString("hex"), 40],
        ]))
      )
        return;
      const found = await db.query<{ proof: Buffer }>(liveProofSql, [
        tenant,
        id,
        dest,
        now,
      ]);
      const proof = found.rows[0]?.proof;
      if (!proof) return;
      const scope = "failure:" + dest.toString("hex");
      const history = await db.query<{ count: number }>(
        "SELECT count(*)::int AS count FROM guest_auth.events WHERE scope=$1 AND happened_at > $2::timestamptz - interval '5 minutes'",
        [scope, now],
      );
      if (history.rows[0]!.count >= 5) return;
      if (
        !timingSafeEqual(
          proof,
          this.hmac("otp", tenant, id, dest.toString("hex"), code),
        )
      ) {
        await db.query(
          "UPDATE guest_auth.challenges SET attempts=attempts+1, proof=CASE WHEN attempts=4 THEN NULL ELSE proof END WHERE id=$1",
          [id],
        );
        await db.query("INSERT INTO guest_auth.events VALUES ($1,$2)", [
          scope,
          now,
        ]);
        return;
      }
      await db.query(
        "UPDATE guest_auth.challenges SET proof=NULL WHERE id=$1",
        [id],
      );
      const accessToken = "guest_" + randomBytes(32).toString("base64url");
      const expires = new Date(now.getTime() + 1800000);
      await db.query(
        "INSERT INTO guest_auth.sessions VALUES ($1,$2,$3,$4,$5)",
        [this.hmac("session", accessToken), randomUUID(), tenant, now, expires],
      );
      return { accessToken, expiresAt: expires.toISOString() };
    });
    if (!result) throw new UnauthorizedException();
    return result;
  }

  private credential(authorization: string | undefined) {
    const token =
      authorization &&
      /^Bearer (guest_[A-Za-z0-9_-]{43})$/.exec(authorization)?.[1];
    if (!token) throw new UnauthorizedException();
    return this.hmac("session", token);
  }

  async identity(
    tenant: string,
    authorization: string | undefined,
  ): Promise<VerifiedGuestIdentity> {
    this.assertTenant(tenant);
    const result = await this.pool.query<{ subject: string; expires_at: Date }>(
      "SELECT subject, expires_at FROM guest_auth.sessions WHERE tenant=$1 AND digest=$2 AND expires_at > clock_timestamp()",
      [tenant, this.credential(authorization)],
    );
    const row = result.rows[0];
    if (!row) throw new UnauthorizedException();
    return {
      kind: "guest" as const,
      subject: row.subject,
      expiresAt: row.expires_at.toISOString(),
    };
  }

  async logout(tenant: string, authorization: string | undefined) {
    this.assertTenant(tenant);
    await this.pool.query(
      "DELETE FROM guest_auth.sessions WHERE tenant=$1 AND digest=$2",
      [tenant, this.credential(authorization)],
    );
  }
}

function input(body: unknown) {
  if (!body || typeof body !== "object" || Array.isArray(body))
    throw new BadRequestException();
  return body as Record<string, unknown>;
}

function destination(value: unknown) {
  if (typeof value !== "string") throw new BadRequestException();
  const result = value.trim().toLowerCase();
  if (
    result.length > 254 ||
    !email.test(result) ||
    result.split("@")[0]!.length > 64
  )
    throw new BadRequestException();
  return result;
}

function challenge(value: unknown) {
  if (typeof value !== "string" || !uuid.test(value))
    throw new BadRequestException();
  return value.toLowerCase();
}

@Controller("v1/tenants/:tenant/guest")
export class GuestController {
  constructor(@Inject(GUEST) private readonly guest: GuestService) {}

  @Post("challenges")
  @HttpCode(202)
  request(
    @Param("tenant") tenant: string,
    @Ip() ip: string,
    @Body() body: unknown,
  ) {
    const data = input(body);
    if (data.channel !== "email" || data.purpose !== "guest")
      throw new BadRequestException();
    return this.guest.request(tenant, destination(data.destination), ip);
  }

  @Post("challenges/resend")
  @HttpCode(202)
  resend(
    @Param("tenant") tenant: string,
    @Ip() ip: string,
    @Body() body: unknown,
  ) {
    const data = input(body);
    return this.guest.request(
      tenant,
      destination(data.destination),
      ip,
      challenge(data.challengeId),
    );
  }

  @Post("verify")
  @HttpCode(200)
  verify(
    @Param("tenant") tenant: string,
    @Ip() ip: string,
    @Body() body: unknown,
  ) {
    const data = input(body);
    if (typeof data.otp !== "string" || !/^\d{6}$/.test(data.otp))
      throw new BadRequestException();
    return this.guest.verify(
      tenant,
      destination(data.destination),
      challenge(data.challengeId),
      data.otp,
      ip,
    );
  }

  @Get("session")
  identity(
    @Param("tenant") tenant: string,
    @Headers("authorization") authorization?: string,
  ) {
    return this.guest.identity(tenant, authorization);
  }

  @Delete("session")
  @HttpCode(204)
  logout(
    @Param("tenant") tenant: string,
    @Headers("authorization") authorization?: string,
  ) {
    return this.guest.logout(tenant, authorization);
  }
}
