import * as oidc from "openid-client";
import { trustedOidcUrl } from "../../../../libs/config/oidc";
import type { ExternalIdentity } from "../../../../libs/contracts";

export const loginCookie = "__Host-slot-login";
export const sessionCookie = "__Host-slot-session";
export const cookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "lax",
  path: "/",
} as const;
export const loginLifetime = 300;
const maximumSessions = 1024;

type Flow = {
  verifier: string;
  state: string;
  nonce: string;
  expires: number;
  claimed?: boolean;
};
export type Session = {
  token: string;
  issuer: string;
  subject: string;
  expires: number;
};
const shared = globalThis as typeof globalThis & {
  slotOidc?: { flows: Map<string, Flow>; sessions: Map<string, Session> };
};
// Both route handlers and server components use the same single-process store.
const store = (shared.slotOidc ??= { flows: new Map(), sessions: new Map() });

function get<T extends { expires: number }>(
  records: Map<string, T>,
  key: string | undefined,
) {
  if (!key) return undefined;
  const entry = records.get(key);
  if (entry && entry.expires <= Date.now()) {
    records.delete(key);
    return undefined;
  }
  return entry;
}

function put<T extends { expires: number }>(records: Map<string, T>, entry: T) {
  if (records.size >= maximumSessions) {
    for (const [key, value] of records)
      if (value.expires <= Date.now()) records.delete(key);
    if (records.size >= maximumSessions)
      throw new Error("Authentication capacity reached");
  }
  const key = oidc.randomState();
  records.set(key, entry);
  return key;
}

export function webSettings() {
  const { AUTH_ISSUER, AUTH_WEB_ORIGIN, AUTH_WEB_SECRET } = process.env;
  if (!AUTH_ISSUER || !AUTH_WEB_ORIGIN || !AUTH_WEB_SECRET)
    throw new Error("Authentication is not configured");
  const allowHttp = process.env.AUTH_ALLOW_LOOPBACK_HTTP === "true";
  const origin = trustedOidcUrl(AUTH_WEB_ORIGIN, allowHttp);
  if (origin.pathname !== "/")
    throw new Error("Web origin must not contain a path");
  return {
    origin,
    issuer: trustedOidcUrl(AUTH_ISSUER, allowHttp),
    secret: AUTH_WEB_SECRET,
    allowHttp,
  };
}

let discovered: Promise<oidc.Configuration> | undefined;
export function provider(settings: ReturnType<typeof webSettings>) {
  discovered ??= oidc
    .discovery(
      settings.issuer,
      "slot-web",
      { id_token_signed_response_alg: "RS256" },
      oidc.ClientSecretBasic(settings.secret),
      {
        timeout: 3,
        execute: [
          ...(settings.allowHttp && settings.issuer.protocol === "http:"
            ? [oidc.allowInsecureRequests]
            : []),
          oidc.enableNonRepudiationChecks,
        ],
      },
    )
    .then((config) => {
      const metadata = config.serverMetadata();
      for (const endpoint of [
        metadata.authorization_endpoint,
        metadata.token_endpoint,
        metadata.jwks_uri,
        metadata.end_session_endpoint,
      ]) {
        if (
          !endpoint ||
          trustedOidcUrl(endpoint, settings.allowHttp).origin !==
            settings.issuer.origin
        ) {
          throw new Error("Unexpected provider endpoint");
        }
      }
      config.timeout = 3;
      return config;
    })
    .catch((error: unknown) => {
      discovered = undefined;
      throw error;
    });
  return discovered;
}

export async function begin(config: oidc.Configuration, redirectUri: string) {
  const verifier = oidc.randomPKCECodeVerifier();
  const state = oidc.randomState();
  const nonce = oidc.randomNonce();
  const url = oidc.buildAuthorizationUrl(config, {
    redirect_uri: redirectUri,
    scope: "openid",
    code_challenge: await oidc.calculatePKCECodeChallenge(verifier),
    code_challenge_method: "S256",
    state,
    nonce,
  });
  return {
    url,
    key: put(store.flows, {
      verifier,
      state,
      nonce,
      expires: Date.now() + loginLifetime * 1000,
    }),
  };
}

export async function finish(
  config: oidc.Configuration,
  url: URL,
  key: string | undefined,
) {
  if (!key) throw new Error("Login expired");
  const flow = get(store.flows, key);
  if (!flow || flow.claimed) throw new Error("Login expired");
  flow.claimed = true;
  try {
    const tokens = await oidc.authorizationCodeGrant(config, url, {
      expectedState: flow.state,
      expectedNonce: flow.nonce,
      pkceCodeVerifier: flow.verifier,
    });
    if (get(store.flows, key) !== flow) throw new Error("Login was cancelled");
    const claims = tokens.claims();
    const seconds = Math.min(tokens.expiresIn() ?? 0, 300);
    if (!claims?.sub || !claims.iss || seconds <= 0 || !tokens.access_token)
      throw new Error("Invalid session");
    const session = {
      token: tokens.access_token,
      issuer: claims.iss,
      subject: claims.sub,
      expires: Date.now() + seconds * 1000,
    };
    return { key: put(store.sessions, session), seconds };
  } finally {
    store.flows.delete(key);
  }
}

export function discardFlow(key: string | undefined) {
  if (key) store.flows.delete(key);
}

export function revoke(key: string | undefined) {
  if (key) store.sessions.delete(key);
}

export async function verifiedIdentity(
  key: string | undefined,
): Promise<ExternalIdentity | undefined> {
  const session = get(store.sessions, key);
  if (!session) return undefined;
  const api = trustedOidcUrl(
    process.env.API_ORIGIN ?? "http://127.0.0.1:4000",
    process.env.AUTH_ALLOW_LOOPBACK_HTTP === "true",
  );
  const response = await fetch(new URL("/v1/identity/me", api), {
    headers: { authorization: "Bearer " + session.token },
    signal: AbortSignal.timeout(2500),
    cache: "no-store",
    redirect: "error",
  });
  if (response.status === 401) {
    revoke(key);
    return undefined;
  }
  if (!response.ok) throw new Error("Identity API unavailable");
  const identity: unknown = await response.json();
  if (
    !identity ||
    typeof identity !== "object" ||
    !("subject" in identity) ||
    identity.subject !== session.subject ||
    !("issuer" in identity) ||
    identity.issuer !== session.issuer
  ) {
    throw new Error("Unexpected verified identity");
  }
  return { issuer: session.issuer, subject: session.subject };
}
