import "reflect-metadata";
import { randomUUID } from "node:crypto";
import {
  Catch,
  Controller,
  Get,
  HttpException,
  Inject,
  Module,
  Optional,
  ServiceUnavailableException,
  type ArgumentsHost,
  type DynamicModule,
  type OnApplicationShutdown,
} from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import {
  FastifyAdapter,
  type NestFastifyApplication,
} from "@nestjs/platform-fastify";
import { Pool } from "pg";
import type { Liveness, Readiness } from "../../../libs/contracts";
import { AccessTokens, IdentityController, TOKEN_VERIFIER } from "./auth";
import {
  GUEST,
  GuestController,
  GuestService,
  guestConfiguration,
} from "./guest";
import { apiEndpoint } from "../../../libs/config";

export function configuration(env: NodeJS.ProcessEnv) {
  const port = Number(env.API_PORT ?? 4000);
  if (
    !/^\d+$/.test(env.API_PORT ?? "4000") ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535
  ) {
    throw new Error("API_PORT must be an integer from 1 to 65535");
  }
  const database = env.DATABASE_URL;
  if (database !== undefined) {
    let url: URL;
    try {
      url = new URL(database);
    } catch {
      throw new Error("DATABASE_URL must be a PostgreSQL URL");
    }
    if (
      !["postgres:", "postgresql:"].includes(url.protocol) ||
      !url.hostname ||
      url.pathname.length < 2 ||
      url.hash
    ) {
      throw new Error(
        "DATABASE_URL must specify a PostgreSQL host and database",
      );
    }
  }
  if (env.DATABASE_REQUIRED === "true" && !database) {
    throw new Error("DATABASE_URL is required when DATABASE_REQUIRED=true");
  }
  if (
    env.DATABASE_REQUIRED !== undefined &&
    !["true", "false"].includes(env.DATABASE_REQUIRED)
  ) {
    throw new Error("DATABASE_REQUIRED must be true or false");
  }
  const origin = env.API_CORS_ORIGIN
    ? apiEndpoint(env.API_CORS_ORIGIN)
    : undefined;
  const host = env.API_HOST ?? "127.0.0.1";
  if (!host || /[\s/\\]/.test(host))
    throw new Error("API_HOST must be a hostname or IP address");
  return {
    port,
    database,
    origin,
    host,
    guest: guestConfiguration(env),
    issuer: env.AUTH_ISSUER,
    allowLoopbackHttp: env.AUTH_ALLOW_LOOPBACK_HTTP === "true",
  };
}

const DATABASE = Symbol("DATABASE");

class Database implements OnApplicationShutdown {
  private readonly pool: Pool | undefined;
  private pendingProbe: Promise<Readiness> | undefined;

  constructor(url: string | undefined) {
    this.pool = url
      ? new Pool({
          connectionString: url,
          max: 4,
          connectionTimeoutMillis: 750,
          query_timeout: 750,
          statement_timeout: 750,
        })
      : undefined;
    this.pool?.on("error", () => {
      console.error(
        JSON.stringify({
          level: "error",
          message: "Idle database connection failed",
        }),
      );
    });
  }

  async readiness(): Promise<Readiness> {
    const pool = this.pool;
    if (!pool) return { status: "ready", database: "not_configured" };

    // Concurrent readiness callers share one connection acquisition and query.
    // The pool bounds acquisition and query separately and discards failed clients.
    this.pendingProbe ??= pool
      .query("SELECT 1")
      .then((): Readiness => ({ status: "ready", database: "reachable" }))
      .catch(
        (): Readiness => ({ status: "unavailable", database: "unreachable" }),
      )
      .finally(() => {
        this.pendingProbe = undefined;
      });
    return this.pendingProbe;
  }

  async onApplicationShutdown() {
    await this.pool?.end();
  }
}

@Controller()
class HealthController {
  constructor(
    @Inject(DATABASE) private readonly database: Database,
    @Optional() @Inject(GUEST) private readonly guest?: GuestService,
  ) {}

  @Get("live")
  live(): Liveness {
    return { status: "ok" };
  }

  @Get("ready")
  async ready(): Promise<Readiness> {
    const [result, guestReady] = await Promise.all([
      this.database.readiness(),
      this.guest?.ready(),
    ]);
    if (result.status === "unavailable" || guestReady === false) {
      throw new ServiceUnavailableException({
        status: "unavailable",
        database: "unreachable",
      });
    }
    return guestReady ? { status: "ready", database: "reachable" } : result;
  }
}

@Catch()
class ErrorFilter {
  catch(error: unknown, host: ArgumentsHost) {
    const http = host.switchToHttp();
    const reply = http.getResponse();
    const request = http.getRequest();
    const status = error instanceof HttpException ? error.getStatus() : 500;
    if (status === 401) reply.header("www-authenticate", "Bearer");
    if (status === 500) request.log.error("Unhandled request failure");
    if (status === 401) {
      void reply.status(401).send({
        code: "unauthorized",
        correlationId: request.id,
        retryable: false,
      });
      return;
    }
    if (request.routeOptions?.url?.startsWith("/v1/tenants/:tenant/guest/")) {
      const code =
        status === 400
          ? "invalid_request"
          : status === 404
            ? "not_found"
            : "request_failed";
      void reply
        .status(status)
        .send({ code, correlationId: request.id, retryable: status >= 500 });
      return;
    }
    const payload =
      status === 503
        ? { status: "unavailable", database: "unreachable" }
        : {
            statusCode: status,
            error: status === 404 ? "Not found" : "Request failed",
          };
    void reply.status(status).send({ ...payload, requestId: request.id });
  }
}

@Module({})
class FoundationModule {}

export async function createApp(
  settings: ReturnType<typeof configuration>,
  logging = true,
) {
  const guest = settings.guest ? new GuestService(settings.guest) : undefined;
  const module: DynamicModule = {
    module: FoundationModule,
    controllers: [
      HealthController,
      ...(settings.issuer ? [IdentityController] : []),
      ...(guest ? [GuestController] : []),
    ],
    providers: [
      ...(guest ? [{ provide: GUEST, useValue: guest }] : []),
      { provide: DATABASE, useFactory: () => new Database(settings.database) },
      ...(settings.issuer
        ? [
            {
              provide: TOKEN_VERIFIER,
              useValue: new AccessTokens(
                settings.issuer,
                settings.allowLoopbackHttp,
              ),
            },
          ]
        : []),
    ],
  };
  const adapter = new FastifyAdapter({
    logger: logging && {
      serializers: {
        req: (req: { method: string }) => ({ method: req.method }),
      },
    },
    requestIdHeader: false,
    genReqId: () => randomUUID(),
  });
  adapter.getInstance().addHook("onRequest", async (request, reply) => {
    reply.header("x-request-id", request.id);
    reply.header("cache-control", "no-store");
  });
  const app = await NestFactory.create<NestFastifyApplication>(
    module,
    adapter,
    {
      logger: false,
      abortOnError: false,
    },
  );
  app.useGlobalFilters(new ErrorFilter());
  if (settings.origin)
    app.enableCors({
      origin: (origin, done) => done(null, origin === settings.origin),
      methods: ["GET"],
    });
  app.enableShutdownHooks();
  return app;
}
