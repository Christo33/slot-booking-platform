import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { createServer, type Socket } from "node:net";
import { test } from "node:test";
import { setTimeout } from "node:timers/promises";
import { Client, Pool } from "pg";
import { GuestService, guestConfiguration, liveProofSql } from "../src/guest";
import { configuration, createApp } from "../src/server";

const configured =
  !!process.env.GUEST_TEST_ADMIN_URL && !!process.env.GUEST_DATABASE_URL;

test(
  "BR11 real PostgreSQL, SMTP delivery and atomic guest verification",
  { skip: !configured },
  async () => {
    const adminUrl = new URL(process.env.GUEST_TEST_ADMIN_URL!);
    assert.equal(adminUrl.hostname, "127.0.0.1");
    assert.equal(adminUrl.port, "55433");
    assert.equal(adminUrl.pathname, "/slot_guest");
    const admin = new Pool({ connectionString: adminUrl.href });
    const tenant = process.env.GUEST_TENANT_ID!;
    const runtime = configuration({
      ...process.env,
      AUTH_ISSUER: "http://127.0.0.1:8180/realms/slot",
      AUTH_ALLOW_LOOPBACK_HTTP: "true",
    });
    const originalQuery = Client.prototype.query;
    let sqlCalls = 0;
    Client.prototype.query = new Proxy(originalQuery, {
      apply(target, client: Client, args) {
        if (client.user === "slot_guest") sqlCalls++;
        return Reflect.apply(target, client, args);
      },
    });
    const app = await createApp(runtime, false);
    const peer = await createApp(runtime, false);
    const mailbox = "http://127.0.0.1:8025/api/v1";
    const fresh = () => `${randomUUID()}@example.invalid`;

    async function inbox(destination: string) {
      for (let count = 0; count < 15; count++) {
        const snapshot = await (await fetch(mailbox + "/messages")).json();
        const message = snapshot.messages.find(
          (row: { To: { Address: string }[] }) =>
            row.To.some((to) => to.Address === destination),
        );
        if (message) {
          const content = await (
            await fetch(mailbox + "/message/" + message.ID)
          ).json();
          const code = /verification code is (\d{6})\./.exec(content.Text)?.[1];
          if (code) return { code, messageId: message.ID };
        }
        await setTimeout(100);
      }
      throw new Error("No OTP arrived in Mailpit");
    }

    try {
      await app.listen(0, "127.0.0.1");
      await peer.listen(0, "127.0.0.1");
      const host = await app.getUrl();
      const root = host + `/v1/tenants/${tenant}/guest/`;
      const peerSession =
        (await peer.getUrl()) + `/v1/tenants/${tenant}/guest/session`;
      const post = (path: string, data: unknown, token?: string) =>
        fetch(root + path, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            ...(token ? { authorization: "Bearer " + token } : {}),
          },
          body: JSON.stringify(data),
        });
      const request = (destination: string) =>
        post("challenges", { destination, channel: "email", purpose: "guest" });
      const verify = (destination: string, challengeId: string, otp: string) =>
        post("verify", { destination, challengeId, otp });
      const identity = (token: string) =>
        fetch(root + "session", {
          headers: { authorization: "Bearer " + token },
        });
      async function open(destination: string) {
        const start = performance.now();
        const response = await request(destination);
        assert.equal(response.status, 202);
        const receipt = await response.json();
        assert.deepEqual(Object.keys(receipt).sort(), [
          "challengeId",
          "expiresAt",
          "resendAfterSeconds",
        ]);
        const proof = await inbox(destination);
        return { ...receipt, ...proof, sendMs: performance.now() - start };
      }

      const unsupported = await post("challenges", {
        destination: fresh(),
        channel: "mobile",
        purpose: "guest",
      });
      assert.equal(unsupported.status, 400);
      assert.deepEqual(await unsupported.json(), {
        code: "invalid_request",
        correlationId: unsupported.headers.get("x-request-id"),
        retryable: false,
      });
      const primary = fresh();
      const requestBefore = sqlCalls;
      const first = await open(primary);
      const requestSql = sqlCalls - requestBefore;
      const material = await admin.query(
        "SELECT proof, attempts FROM guest_auth.challenges WHERE id=$1",
        [first.challengeId],
      );
      assert.equal(material.rows[0].proof.length, 32);
      assert(!material.rows[0].proof.equals(Buffer.from(first.code)));
      assert.equal(
        (await verify(fresh(), first.challengeId, first.code)).status,
        401,
      );
      const start = performance.now();
      const pair = await Promise.all([
        verify(primary, first.challengeId, first.code),
        verify(primary, first.challengeId, first.code),
      ]);
      assert.deepEqual(pair.map((entry) => entry.status).sort(), [200, 401]);
      const verifyMs = performance.now() - start;
      const issued = await pair.find((entry) => entry.ok)!.json();
      assert.equal(
        (await verify(primary, first.challengeId, first.code)).status,
        401,
      );
      const startRead = performance.now();
      const readBefore = sqlCalls;
      const read = await identity(issued.accessToken);
      const readSql = sqlCalls - readBefore;
      assert.equal(read.status, 200);
      const guest = await read.json();
      assert.deepEqual(Object.keys(guest).sort(), [
        "expiresAt",
        "kind",
        "subject",
      ]);
      assert.equal(guest.kind, "guest");
      const readMs = performance.now() - startRead;
      const registered = await fetch(host + "/v1/identity/me", {
        headers: { authorization: "Bearer " + issued.accessToken },
      });
      assert.equal(registered.status, 401);
      assert(
        !JSON.stringify(await registered.json()).includes(issued.accessToken),
      );
      const headers = { authorization: "Bearer " + issued.accessToken };
      assert.equal((await fetch(peerSession, { headers })).status, 200);
      assert.equal(
        (
          await fetch(peerSession, {
            method: "DELETE",
            headers,
          })
        ).status,
        204,
      );
      assert.equal((await identity(issued.accessToken)).status, 401);

      const limited = fresh();
      const second = await open(limited);
      const wrong = second.code === "123456" ? "234567" : "123456";
      for (let i = 0; i < 5; i++)
        assert.equal(
          (await verify(limited, second.challengeId, wrong)).status,
          401,
        );
      assert.equal(
        (await verify(limited, second.challengeId, second.code)).status,
        401,
      );
      const attempts = await admin.query(
        "SELECT attempts, proof FROM guest_auth.challenges WHERE id=$1",
        [second.challengeId],
      );
      assert.equal(attempts.rows[0].attempts, 5);
      assert.equal(attempts.rows[0].proof, null);

      const timing = fresh();
      const old = await open(timing);
      const resend = (challengeId: string) =>
        post("challenges/resend", { destination: timing, challengeId });
      const exists = async (id: string) =>
        (
          await admin.query("SELECT 1 FROM guest_auth.challenges WHERE id=$1", [
            id,
          ])
        ).rowCount === 1;
      const early = await resend(old.challengeId);
      assert.equal(early.status, 202);
      assert.equal(await exists((await early.json()).challengeId), false);
      const age = async (id: string) => {
        await admin.query(
          `UPDATE guest_auth.events event SET happened_at=event.happened_at-interval '61 seconds'
          FROM guest_auth.challenges challenge WHERE challenge.id=$1 AND
          event.scope='send:' || encode(challenge.destination_key,'hex') AND event.happened_at=challenge.created_at`,
          [id],
        );
        await admin.query(
          "UPDATE guest_auth.challenges SET created_at=created_at-interval '61 seconds', expires_at=expires_at-interval '61 seconds' WHERE id=$1",
          [id],
        );
      };
      await age(old.challengeId);
      const resends = await Promise.all([
        resend(old.challengeId),
        resend(old.challengeId),
      ]);
      const ids = await Promise.all(
        resends.map(async (response) => (await response.json()).challengeId),
      );
      const presence = await Promise.all(ids.map(exists));
      assert.equal(presence.filter(Boolean).length, 1);
      const winner = ids[presence.indexOf(true)]!;
      assert.equal(
        (await verify(timing, old.challengeId, old.code)).status,
        401,
      );
      const replacement = await inbox(timing);
      assert.notEqual(replacement.messageId, old.messageId);
      await age(winner);
      const third = (await (await resend(winner)).json()).challengeId;
      assert(await exists(third));
      await age(third);
      assert.equal(
        await exists((await (await resend(third)).json()).challengeId),
        false,
      );

      const expires = fresh();
      const stale = await open(expires);
      const boundary = (
        await admin.query(
          "SELECT expires_at, destination_key FROM guest_auth.challenges WHERE id=$1",
          [stale.challengeId],
        )
      ).rows[0];
      assert.equal(
        (
          await admin.query(liveProofSql, [
            tenant,
            stale.challengeId,
            boundary.destination_key,
            new Date(boundary.expires_at.getTime() - 1),
          ])
        ).rowCount,
        1,
      );
      assert.equal(
        (
          await admin.query(liveProofSql, [
            tenant,
            stale.challengeId,
            boundary.destination_key,
            boundary.expires_at,
          ])
        ).rowCount,
        0,
      );
      await admin.query(
        `WITH stamp AS (SELECT date_trunc('milliseconds',clock_timestamp()) AS at)
      UPDATE guest_auth.challenges SET created_at=stamp.at-interval '5 minutes',expires_at=stamp.at
      FROM stamp WHERE id=$1`,
        [stale.challengeId],
      );
      assert.equal(
        (await verify(expires, stale.challengeId, stale.code)).status,
        401,
      );
      const sessionEmail = fresh();
      const beforeExpiry = await open(sessionEmail);
      const verifyBefore = sqlCalls;
      const expiring = await (
        await verify(sessionEmail, beforeExpiry.challengeId, beforeExpiry.code)
      ).json();
      const verifySql = sqlCalls - verifyBefore;
      assert.deepEqual([requestSql, verifySql, readSql], [10, 10, 1]);
      console.log(
        `Guest database statements observed: request ${requestSql}, successful verify ${verifySql}, session read ${readSql}`,
      );
      const sessionSubject = (
        await (await identity(expiring.accessToken)).json()
      ).subject;
      const reissue = await admin.query(
        "UPDATE guest_auth.sessions SET created_at=created_at-interval '30 minutes',expires_at=expires_at-interval '30 minutes' WHERE subject=$1 AND tenant=$2 RETURNING created_at",
        [sessionSubject, tenant],
      );
      assert((reissue.rowCount ?? 0) > 0);
      assert.equal((await identity(expiring.accessToken)).status, 401);
      console.log(
        `Local guest smoke: SMTP request+capture ${first.sendMs.toFixed(1)} ms, concurrent verify pair ${verifyMs.toFixed(1)} ms, session validation ${readMs.toFixed(1)} ms`,
      );
    } finally {
      await peer.close();
      await app.close();
      await admin.end();
      Client.prototype.query = originalQuery;
    }
  },
);

test(
  "SMTP refusal and stalled greeting are bounded and consume the send window",
  { skip: !configured },
  async () => {
    const active = new Set<Socket>();
    const server = createServer((socket) => {
      active.add(socket);
      socket.once("close", () => active.delete(socket));
    });
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    const address = server.address();
    assert(address && typeof address !== "string");
    const settings = guestConfiguration(process.env)!;
    for (const port of [1, address.port]) {
      const guest = new GuestService({ ...settings, smtpPort: port });
      const destination = `${randomUUID()}@example.invalid`;
      const begin = performance.now();
      try {
        const first = await guest.request(
          settings.tenant,
          destination,
          "isolated-test-ip",
        );
        assert(performance.now() - begin < 3000);
        const repeated = await guest.request(
          settings.tenant,
          destination,
          "isolated-test-ip",
          first.challengeId,
        );
        const admin = new Pool({
          connectionString: process.env.GUEST_TEST_ADMIN_URL,
        });
        try {
          const result = await admin.query(
            "SELECT id FROM guest_auth.challenges WHERE id=ANY($1::uuid[])",
            [[first.challengeId, repeated.challengeId]],
          );
          assert.deepEqual(
            result.rows.map((row) => row.id),
            [first.challengeId],
          );
        } finally {
          await admin.end();
        }
      } finally {
        await guest.onApplicationShutdown();
      }
    }
    for (const socket of active) socket.destroy();
    await new Promise<void>((resolve) => server.close(() => resolve()));
  },
);
