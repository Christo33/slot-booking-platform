export const nativeRedirect = "slotbooking://oauth/callback";

export type NativeSession = {
  access: string;
  refresh: string;
  expires: number;
  binding: string;
};

// Secure storage operations must observe rotation and logout in the order
// requested, even when several screens start reading the session at once.
export function serializeSessionOperations() {
  let tail = Promise.resolve();
  return function run<T>(operation: () => Promise<T>): Promise<T> {
    const result = tail.then(operation);
    tail = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  };
}

export function callbackCode(
  result: { type: string; url?: string; params?: Record<string, string> },
  expectedState: string,
): string | undefined {
  if (result.type === "cancel" || result.type === "dismiss") return undefined;
  if (result.type !== "success" || !result.url)
    throw new Error("Invalid callback");
  const delimiter = result.url.indexOf("?");
  if (
    delimiter < 0 ||
    result.url.slice(0, delimiter) !== nativeRedirect ||
    result.url.includes("#")
  ) {
    throw new Error("Invalid callback");
  }
  const query = new URLSearchParams(result.url.slice(delimiter + 1));
  if (
    query.getAll("state").length !== 1 ||
    query.getAll("code").length !== 1 ||
    query.get("state") !== expectedState ||
    result.params?.state !== expectedState ||
    result.params.code !== query.get("code") ||
    !result.params.code
  ) {
    throw new Error("Invalid callback");
  }
  return result.params.code;
}

export async function currentSession(
  session: NativeSession,
  now: number,
  refresh: (credential: string) => Promise<NativeSession>,
  clear: () => Promise<void>,
) {
  if (session.expires > now + 10000) return session;
  try {
    return await refresh(session.refresh);
  } catch {
    await clear();
    throw new Error("Session expired");
  }
}

export async function clearAndLogout(
  clear: () => Promise<void>,
  end: () => Promise<void>,
) {
  await clear();
  await end();
}
