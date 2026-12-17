import { randomState } from "openid-client";
import { trustedOidcUrl } from "../../../../libs/config/oidc";

export const guestCookie = "__Host-slot-guest";
export const proofCookie = "__Host-slot-guest-proof";
export const guestCookies = {
  secure: true,
  httpOnly: true,
  sameSite: "lax",
  path: "/",
} as const;

type Pending = {
  destination: string;
  challengeId: string;
  expiresAt: number;
  resendAt: number;
};
const shared = globalThis as typeof globalThis & {
  slotGuestPending?: Map<string, Pending>;
};
const flows = (shared.slotGuestPending ??= new Map());

export function pending(key?: string) {
  if (!key) return undefined;
  const flow = flows.get(key);
  if (flow && flow.expiresAt <= Date.now()) {
    flows.delete(key);
    return undefined;
  }
  return flow;
}

export function forget(key?: string) {
  if (key) flows.delete(key);
}

export function save(flow: Pending) {
  if (flows.size >= 1024) {
    for (const key of flows.keys()) pending(key);
    if (flows.size >= 1024) throw new Error("Verification unavailable");
  }
  const id = randomState();
  flows.set(id, flow);
  return id;
}

export function webGuestSettings() {
  const tenant = process.env.GUEST_TENANT_ID;
  const value = process.env.GUEST_WEB_ORIGIN;
  if (!tenant || !/^[0-9a-f-]{36}$/i.test(tenant) || !value)
    throw new Error("Guest verification is disabled");
  const loopback = process.env.GUEST_LOCAL_SMTP === "true";
  const origin = trustedOidcUrl(value, loopback);
  if (origin.pathname !== "/") throw new Error("Invalid guest origin");
  const api = trustedOidcUrl(
    process.env.API_ORIGIN ?? "http://127.0.0.1:4000",
    loopback,
  );
  return { origin, endpoint: new URL(`/v1/tenants/${tenant}/guest/`, api) };
}

export async function guestRequest(
  path: string,
  data?: unknown,
  token?: string,
  method = data === undefined ? "GET" : "POST",
) {
  const response = await fetch(new URL(path, webGuestSettings().endpoint), {
    method,
    headers: {
      ...(data === undefined ? {} : { "content-type": "application/json" }),
      ...(token ? { authorization: "Bearer " + token } : {}),
    },
    body: data === undefined ? undefined : JSON.stringify(data),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(4000),
  });
  return response;
}
