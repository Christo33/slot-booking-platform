import assert from "node:assert/strict";
import { test } from "node:test";
import { configuration, createApp } from "../apps/api/src/server";
import { apiEndpoint } from "../libs/config";
import { isReadiness } from "../libs/validation";

test("configuration rejects invalid ports, origins and missing required database", () => {
  for (const value of ["0", "65536", "abc", "1e3"]) {
    assert.throws(() => configuration({ API_PORT: value }));
  }
  assert.throws(() => configuration({ DATABASE_REQUIRED: "true" }));
  assert.throws(() => configuration({ DATABASE_REQUIRED: "" }));
  assert.throws(() => configuration({ API_HOST: "bad host" }));
  assert.throws(() =>
    configuration({ API_CORS_ORIGIN: "https://example.com/path" }),
  );
  assert.throws(
    () => configuration({ DATABASE_URL: "invalid confidential input" }),
    { message: "DATABASE_URL must be a PostgreSQL URL" },
  );
  assert.throws(() =>
    configuration({ DATABASE_URL: "postgresql://localhost" }),
  );
  assert.throws(() => apiEndpoint("https://example.com/private"));
  assert.throws(() => apiEndpoint("https://person@example.com"));
  assert.equal(apiEndpoint("https://example.com/"), "https://example.com");
});

test("readiness contract distinguishes absent, reachable and unreachable databases", () => {
  assert.equal(
    isReadiness({ status: "ready", database: "not_configured" }),
    true,
  );
  assert.equal(
    isReadiness({ status: "unavailable", database: "reachable" }),
    false,
  );
  assert.equal(isReadiness(null), false);
  assert.equal(
    isReadiness({ status: "ready", database: ["reachable"] }),
    false,
  );
});

test("real HTTP response codes, correlation, restricted CORS and unconfigured readiness", async () => {
  const app = await createApp(
    configuration({ API_CORS_ORIGIN: "http://localhost:3000" }),
    false,
  );
  try {
    await app.listen(0, "127.0.0.1");
    const url = await app.getUrl();
    const live = await fetch(url + "/live", {
      headers: { origin: "http://localhost:3000", "x-request-id": "untrusted" },
    });
    assert.equal(live.status, 200);
    assert.deepEqual(await live.json(), { status: "ok" });
    assert.equal(
      live.headers.get("access-control-allow-origin"),
      "http://localhost:3000",
    );
    assert.match(live.headers.get("x-request-id") ?? "", /^[a-f0-9-]{36}$/);
    const ready = await fetch(url + "/ready", {
      headers: { origin: "https://example.com" },
    });
    assert.equal(ready.headers.get("access-control-allow-origin"), null);
    const preflight = await fetch(url + "/ready", {
      method: "OPTIONS",
      headers: {
        origin: "http://localhost:3000",
        "access-control-request-method": "GET",
      },
    });
    assert.equal(preflight.status, 204);
    assert.equal(preflight.headers.get("access-control-allow-methods"), "GET");
    assert.deepEqual(await ready.json(), {
      status: "ready",
      database: "not_configured",
    });
    const missing = await fetch(url + "/missing");
    assert.equal(missing.status, 404);
    assert.equal(
      (await missing.json()).requestId,
      missing.headers.get("x-request-id"),
    );
  } finally {
    await app.close();
  }
});

test("failed database readiness returns 503 while process stays live", async () => {
  const app = await createApp(
    configuration({ DATABASE_URL: "postgresql://localhost:1/example" }),
    false,
  );
  try {
    await app.listen(0, "127.0.0.1");
    const url = await app.getUrl();
    const ready = await fetch(url + "/ready");
    assert.equal(ready.status, 503);
    assert.equal((await ready.json()).database, "unreachable");
    assert.equal((await fetch(url + "/live")).status, 200);
  } finally {
    await app.close();
  }
});

test(
  "configured database accepts a real query",
  { skip: !process.env.TEST_DATABASE_URL },
  async () => {
    const app = await createApp(
      configuration({ DATABASE_URL: process.env.TEST_DATABASE_URL }),
      false,
    );
    try {
      await app.listen(0, "127.0.0.1");
      const result = await fetch((await app.getUrl()) + "/ready");
      assert.equal(result.status, 200);
      assert.deepEqual(await result.json(), {
        status: "ready",
        database: "reachable",
      });
    } finally {
      await app.close();
    }
  },
);
