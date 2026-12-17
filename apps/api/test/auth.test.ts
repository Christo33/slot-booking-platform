import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { setTimeout } from "node:timers/promises";
import { test } from "node:test";
import { exportJWK, generateKeyPair, SignJWT, UnsecuredJWT } from "jose";
import { AccessTokens } from "../src/auth";
import { configuration, createApp } from "../src/server";

test("access token verification rejects invalid claims and follows JWKS rotation", async () => {
  const first = await generateKeyPair("RS256");
  const next = await generateKeyPair("RS256");
  const firstJwk = {
    ...(await exportJWK(first.publicKey)),
    kid: "first",
    alg: "RS256",
  };
  const nextJwk = {
    ...(await exportJWK(next.publicKey)),
    kid: "next",
    alg: "RS256",
  };
  let keys = [firstJwk];
  const jwks = createServer((_request, response) => {
    response.setHeader("content-type", "application/json");
    response.end(JSON.stringify({ keys }));
  });
  jwks.listen(0, "127.0.0.1");
  await once(jwks, "listening");
  const address = jwks.address();
  assert(address && typeof address !== "string");
  const issuer = `http://127.0.0.1:${address.port}/realms/slot`;
  const verify = new AccessTokens(issuer, true);
  const now = Math.floor(Date.now() / 1000);
  const claims = {
    iss: issuer,
    sub: "fixture",
    aud: "slot-api",
    typ: "Bearer",
    azp: "slot-web",
    iat: now,
    exp: now + 120,
  };
  const sign = (changes = {}, kid = "first", key = first.privateKey) =>
    new SignJWT({ ...claims, ...changes })
      .setProtectedHeader({ alg: "RS256", kid })
      .sign(key);
  const header = (raw: string) => "Bearer " + raw;
  const reject = async (authorization: string | undefined) => {
    await assert.rejects(
      verify.identity(authorization),
      (error: Error) => error.message === "Unauthorized",
    );
  };

  try {
    const valid = await sign();
    assert.deepEqual(await verify.identity(header(valid)), {
      issuer,
      subject: "fixture",
    });
    await reject(undefined);
    await reject("Bearer malformed");
    await reject(header(await sign({}, "first", next.privateKey)));
    await reject(header(await sign({ iss: issuer + "/wrong" })));
    await reject(header(await sign({ aud: "different-api" })));
    await reject(header(await sign({ exp: now - 1 })));
    await reject(header(await sign({ nbf: now + 120 })));
    await reject(header(await sign({ typ: "ID" })));
    await reject(header(await sign({ azp: "other-client" })));
    await reject(header(await new UnsecuredJWT(claims).encode()));
    const hmac = await new SignJWT(claims)
      .setProtectedHeader({ alg: "HS256", kid: "first" })
      .sign(new Uint8Array(32));
    await reject(header(hmac));
    const rotated = header(await sign({}, "next", next.privateKey));
    await reject(rotated);

    const app = await createApp(
      configuration({ AUTH_ISSUER: issuer, AUTH_ALLOW_LOOPBACK_HTTP: "true" }),
      false,
    );
    try {
      await app.listen(0, "127.0.0.1");
      const origin = await app.getUrl();
      const response = await fetch(origin + "/v1/identity/me", {
        headers: { authorization: header(valid) },
      });
      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), { issuer, subject: "fixture" });
      const invalid = await fetch(origin + "/v1/identity/me", {
        headers: { authorization: "Bearer sensitive-fixture" },
      });
      assert.equal(invalid.status, 401);
      assert.equal(invalid.headers.get("www-authenticate"), "Bearer");
      assert(
        !JSON.stringify(await invalid.json()).includes("sensitive-fixture"),
      );
    } finally {
      await app.close();
    }

    keys = [nextJwk];
    await setTimeout(5100);
    assert.deepEqual(await verify.identity(rotated), {
      issuer,
      subject: "fixture",
    });
    await reject(header(valid));
  } finally {
    await new Promise<void>((resolve) => jwks.close(() => resolve()));
  }
  const cold = new AccessTokens(issuer, true);
  await assert.rejects(cold.identity(header(await sign())), {
    message: "Unauthorized",
  });
});
