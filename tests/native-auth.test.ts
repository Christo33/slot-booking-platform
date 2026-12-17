import assert from "node:assert/strict";
import { test } from "node:test";
import {
  callbackCode,
  clearAndLogout,
  currentSession,
  type NativeSession,
} from "../apps/mobile/session-logic";

test("native auth distinguishes cancellation from invalid callback and checks redirect and state", () => {
  assert.equal(callbackCode({ type: "cancel" }, "state"), undefined);
  const valid = {
    type: "success",
    url: "slotbooking://oauth/callback?state=state&code=fixture",
    params: { state: "state", code: "fixture" },
  };
  assert.equal(callbackCode(valid, "state"), "fixture");
  assert.throws(() => callbackCode(valid, "different"));
  assert.throws(() =>
    callbackCode(
      { ...valid, url: valid.url.replace("slotbooking", "different") },
      "state",
    ),
  );
  assert.throws(() =>
    callbackCode({ ...valid, url: valid.url + "&code=duplicate" }, "state"),
  );
});

test("native expiry rotates credentials and clears storage on refresh failure", async () => {
  const session: NativeSession = {
    access: "fixture",
    refresh: "fixture",
    expires: 30000,
    binding: "test",
  };
  let clears = 0;
  const clear = async () => {
    clears++;
  };
  const fail = async () => {
    throw new Error("provider failure");
  };
  assert.equal(await currentSession(session, 0, fail, clear), session);
  const renewed = { ...session, expires: 60000 };
  assert.equal(
    await currentSession(session, 30000, async () => renewed, clear),
    renewed,
  );
  await assert.rejects(currentSession(session, 30000, fail, clear), {
    message: "Session expired",
  });
  assert.equal(clears, 1);
});

test("native logout clears local credentials before provider logout", async () => {
  const events: string[] = [];
  await assert.rejects(
    clearAndLogout(
      async () => {
        events.push("clear");
      },
      async () => {
        events.push("provider");
        throw new Error("provider unavailable");
      },
    ),
  );
  assert.deepEqual(events, ["clear", "provider"]);
});
