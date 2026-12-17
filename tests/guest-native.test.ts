import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { test } from "node:test";
import {
  boundGuestToken,
  guestCredential,
  guestIdentity,
  guestReceipt,
} from "../libs/validation/guest";

test("native guest state accepts only structured guest responses", () => {
  const expiresAt = new Date(Date.now() + 60000).toISOString();
  assert(
    guestReceipt({
      challengeId: randomUUID(),
      expiresAt,
      resendAfterSeconds: 60,
    }),
  );
  assert(
    !guestReceipt({
      challengeId: "invalid",
      expiresAt,
      resendAfterSeconds: 60,
    }),
  );
  assert(
    !guestCredential({ accessToken: "registered.fixture.jwt", expiresAt }),
  );
  assert(guestIdentity({ kind: "guest", subject: randomUUID(), expiresAt }));
  assert(
    !guestIdentity({ kind: "registered", subject: randomUUID(), expiresAt }),
  );
});

test("native guest restore rejects malformed, expired and cross-environment credentials", () => {
  const now = Date.now();
  const accessToken = "guest_" + randomBytes(32).toString("base64url");
  const credential = {
    accessToken,
    expiresAt: new Date(now + 1000).toISOString(),
  };
  const raw = JSON.stringify({ binding: "fixture", credential });
  assert.equal(boundGuestToken(raw, "fixture", now), accessToken);
  assert.equal(boundGuestToken(raw, "other", now), undefined);
  assert.equal(boundGuestToken(raw, "fixture", now + 1000), undefined);
  assert.equal(boundGuestToken("malformed json", "fixture", now), undefined);
});
