import assert from "node:assert/strict";
import { test } from "node:test";
import {
  callbackCode,
  clearAndLogout,
  currentSession,
  serializeSessionOperations,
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

test("queued native reads share rotated credentials and logout clears the replacement", async () => {
  const run = serializeSessionOperations();
  const gate = Promise.withResolvers<void>();
  const started = Promise.withResolvers<void>();
  let saved: NativeSession | undefined = {
    access: "original",
    refresh: "original",
    expires: 0,
    binding: "test",
  };
  let refreshes = 0;
  const clear = async () => {
    saved = undefined;
  };
  const read = () =>
    run(async () => {
      if (!saved) return undefined;
      return currentSession(
        saved,
        10,
        async (credential) => {
          assert.equal(credential, "original");
          refreshes++;
          started.resolve();
          await gate.promise;
          return (saved = {
            access: "rotated",
            refresh: "rotated",
            expires: 60000,
            binding: "test",
          });
        },
        clear,
      );
    });
  const first = read();
  await started.promise;
  const second = read();
  const logout = run(clear);
  gate.resolve();
  assert.equal((await first)?.access, "rotated");
  assert.equal((await second)?.access, "rotated");
  await logout;
  assert.equal(await read(), undefined);
  assert.equal(refreshes, 1);
});
