import { AuthRequest } from "expo-auth-session";
import * as SecureStore from "expo-secure-store";
import * as Browser from "expo-web-browser";
import { trustedOidcUrl } from "../../libs/config/oidc";
import { apiEndpoint } from "../../libs/config";
import type { ExternalIdentity } from "../../libs/contracts";
import {
  callbackCode,
  clearAndLogout,
  currentSession,
  nativeRedirect,
  serializeSessionOperations,
  type NativeSession,
} from "./session-logic";

const storeKey = "slot.native-session";
const clientId = "slot-mobile";
const storage = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};
const withSession = serializeSessionOperations();
let loginGeneration = 0;

function settings() {
  const input = process.env.EXPO_PUBLIC_AUTH_ISSUER;
  const api = process.env.EXPO_PUBLIC_API_ORIGIN;
  if (!input || !api)
    throw new Error("Native authentication is not configured");
  const allowHttp =
    __DEV__ && process.env.EXPO_PUBLIC_AUTH_LOOPBACK_HTTP === "true";
  const issuer = trustedOidcUrl(input, allowHttp).href.replace(/\/$/, "");
  const origin = trustedOidcUrl(apiEndpoint(api), allowHttp).origin;
  const oidc = issuer + "/protocol/openid-connect";
  return { issuer, origin, oidc, binding: issuer + "|" + origin };
}

async function tokens(
  config: ReturnType<typeof settings>,
  fields: Record<string, string>,
) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(config.oidc + "/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ client_id: clientId, ...fields }).toString(),
      signal: controller.signal,
      redirect: "error",
    });
    if (!response.ok || response.redirected)
      throw new Error("Token request failed");
    const payload = await response.json();
    if (
      payload.token_type?.toLowerCase() !== "bearer" ||
      typeof payload.access_token !== "string" ||
      typeof payload.refresh_token !== "string" ||
      !payload.access_token ||
      !payload.refresh_token ||
      typeof payload.expires_in !== "number" ||
      !Number.isFinite(payload.expires_in) ||
      payload.expires_in <= 0
    ) {
      throw new Error("Invalid token response");
    }
    const entry: NativeSession = {
      access: payload.access_token,
      refresh: payload.refresh_token,
      expires: Date.now() + Math.min(payload.expires_in, 300) * 1000,
      binding: config.binding,
    };
    await SecureStore.setItemAsync(storeKey, JSON.stringify(entry), storage);
    return entry;
  } finally {
    clearTimeout(timeout);
  }
}

function deleteSession() {
  return SecureStore.deleteItemAsync(storeKey, storage);
}

export function clearNativeSession() {
  loginGeneration++;
  return withSession(deleteSession);
}

async function saved(
  config: ReturnType<typeof settings>,
): Promise<NativeSession | undefined> {
  const raw = await SecureStore.getItemAsync(storeKey, storage);
  if (!raw) return undefined;
  try {
    const item = JSON.parse(raw);
    if (
      item.binding === config.binding &&
      typeof item.access === "string" &&
      typeof item.refresh === "string" &&
      Number.isFinite(item.expires)
    )
      return item;
  } catch {
    // Invalid stored data requires a fresh sign-in.
  }
  await deleteSession();
}

export async function startNativeLogin() {
  const generation = ++loginGeneration;
  const config = settings();
  const request = new AuthRequest({
    clientId,
    redirectUri: nativeRedirect,
    scopes: ["openid"],
    usePKCE: true,
  });
  const result = await request.promptAsync({
    authorizationEndpoint: config.oidc + "/auth",
  });
  const code = callbackCode(result, request.state);
  if (!code) return false;
  if (!request.codeVerifier) throw new Error("Missing PKCE verifier");
  const verifier = request.codeVerifier;
  return withSession(async () => {
    if (generation !== loginGeneration) return false;
    await tokens(config, {
      grant_type: "authorization_code",
      code,
      code_verifier: verifier,
      redirect_uri: nativeRedirect,
    });
    return generation === loginGeneration;
  });
}

export async function nativeIdentity(): Promise<ExternalIdentity | undefined> {
  if (!process.env.EXPO_PUBLIC_AUTH_ISSUER) return undefined;
  const config = settings();
  const generation = loginGeneration;
  const session = await withSession(async () => {
    const entry = await saved(config);
    if (!entry) return undefined;
    return currentSession(
      entry,
      Date.now(),
      (refresh) =>
        tokens(config, { grant_type: "refresh_token", refresh_token: refresh }),
      deleteSession,
    );
  });
  if (!session || generation !== loginGeneration) return undefined;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(config.origin + "/v1/identity/me", {
      headers: { authorization: "Bearer " + session.access },
      signal: controller.signal,
      redirect: "error",
    });
    if (response.status === 401) {
      await withSession(async () => {
        if (generation !== loginGeneration) return;
        const entry = await saved(config);
        if (
          entry?.access === session.access &&
          entry.refresh === session.refresh
        )
          await deleteSession();
      });
      return undefined;
    }
    if (!response.ok || response.redirected)
      throw new Error("Identity unavailable");
    const identity = await response.json();
    if (
      identity.issuer !== config.issuer ||
      typeof identity.subject !== "string" ||
      !identity.subject
    ) {
      throw new Error("Invalid identity");
    }
    if (generation === loginGeneration)
      return { issuer: identity.issuer, subject: identity.subject };
  } finally {
    clearTimeout(timeout);
  }
}

export async function endNativeLogin() {
  await clearAndLogout(clearNativeSession, async () => {
    const config = settings();
    const returnUri = "slotbooking://oauth/logout";
    const url = new URL(config.oidc + "/logout");
    url.searchParams.set("client_id", clientId);
    url.searchParams.set("post_logout_redirect_uri", returnUri);
    const result = await Browser.openAuthSessionAsync(url.href, returnUri);
    if (result.type !== "success" || result.url !== returnUri) {
      throw new Error("Provider logout was not confirmed");
    }
  });
}
