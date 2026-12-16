import assert from "node:assert/strict";
import { createConnection, createServer, type Socket } from "node:net";
import { once } from "node:events";
import { test } from "node:test";
import { configuration, createApp } from "../apps/api/src/server";

async function tcpFixture(onConnect: (socket: Socket) => void) {
  const active = new Set<Socket>();
  const server = createServer((socket) => {
    active.add(socket);
    socket.on("error", () => {});
    socket.once("close", () => active.delete(socket));
    onConnect(socket);
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  assert(address && typeof address !== "string");
  return {
    port: address.port,
    disconnect() {
      for (const socket of active) socket.destroy();
    },
    async close() {
      for (const socket of active) socket.destroy();
      await new Promise<void>((resolve) => server.close(() => resolve()));
    },
  };
}

test("stalled database startup is bounded for concurrent correlated readiness checks", async () => {
  let connectionCount = 0;
  const tcp = await tcpFixture(() => {
    connectionCount++;
  });
  const url = new URL("postgresql://127.0.0.1/foundation");
  url.port = String(tcp.port);
  const app = await createApp(configuration({ DATABASE_URL: url.href }), false);
  try {
    await app.listen(0, "127.0.0.1");
    const origin = await app.getUrl();
    const start = performance.now();
    const responses = await Promise.all(
      Array.from({ length: 8 }, () =>
        fetch(origin + "/ready", { signal: AbortSignal.timeout(2200) }),
      ),
    );
    assert(performance.now() - start < 2000);
    assert.equal(connectionCount, 1);
    const ids = new Set();
    for (const response of responses) {
      assert.equal(response.status, 503);
      const id = response.headers.get("x-request-id");
      assert.match(id ?? "", /^[a-f0-9-]{36}$/);
      ids.add(id);
      assert.deepEqual(await response.json(), {
        status: "unavailable",
        database: "unreachable",
        requestId: id,
      });
    }
    assert.equal(ids.size, responses.length);
    assert.equal((await fetch(origin + "/live")).status, 200);
  } finally {
    await app.close();
    await tcp.close();
  }
});

test(
  "real PostgreSQL recovers after startup outage and disconnect, then closes its pool",
  {
    skip: !process.env.TEST_DATABASE_URL,
  },
  async () => {
    const upstreamUrl = new URL(process.env.TEST_DATABASE_URL!);
    let available = false;
    let stallReplies = false;
    const upstreams = new Set<Socket>();
    const proxy = await tcpFixture((downstream) => {
      if (!available) {
        downstream.destroy();
        return;
      }
      // The controlled endpoint forwards PostgreSQL unchanged.
      const upstream = createConnection({
        host: upstreamUrl.hostname,
        port: Number(upstreamUrl.port || 5432),
      });
      upstreams.add(upstream);
      upstream.once("close", () => {
        upstreams.delete(upstream);
        downstream.destroy();
      });
      upstream.on("error", () => upstream.destroy());
      downstream.once("close", () => upstream.destroy());
      downstream.pipe(upstream);
      upstream.on("data", (data) => {
        if (!stallReplies) downstream.write(data);
      });
    });
    const url = new URL(upstreamUrl);
    url.hostname = "127.0.0.1";
    url.port = String(proxy.port);
    const app = await createApp(
      configuration({ DATABASE_REQUIRED: "true", DATABASE_URL: url.href }),
      false,
    );
    try {
      await app.listen(0, "127.0.0.1");
      const origin = await app.getUrl();
      const state = async () => {
        const response = await fetch(origin + "/ready", {
          signal: AbortSignal.timeout(2200),
        });
        return [response.status, (await response.json()).database];
      };
      assert.deepEqual(await state(), [503, "unreachable"]);
      available = true;
      assert.deepEqual(await state(), [200, "reachable"]);
      available = false;
      const disconnects = [...upstreams].map((socket) => once(socket, "close"));
      proxy.disconnect();
      await Promise.all(disconnects);
      assert.deepEqual(await state(), [503, "unreachable"]);
      available = true;
      assert.deepEqual(await state(), [200, "reachable"]);
      stallReplies = true;
      const before = performance.now();
      assert.deepEqual(await state(), [503, "unreachable"]);
      assert(performance.now() - before < 2000);
      stallReplies = false;
      assert.deepEqual(await state(), [200, "reachable"]);
      assert.equal(upstreams.size, 1);
      const closed = [...upstreams].map((socket) => once(socket, "close"));
      await app.close();
      await Promise.all(closed);
      assert.equal(upstreams.size, 0);
      await assert.rejects(
        fetch(origin + "/live", { signal: AbortSignal.timeout(2000) }),
      );
    } finally {
      // The successful path already closed the app to assert pool cleanup.
      if (app.getHttpServer().listening) await app.close();
      await proxy.close();
    }
  },
);
