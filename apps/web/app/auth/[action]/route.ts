import { buildEndSessionUrl } from "openid-client";
import { NextRequest, NextResponse } from "next/server";
import {
  begin,
  cookieOptions,
  discardFlow,
  finish,
  loginCookie,
  loginLifetime,
  provider,
  revoke,
  sessionCookie,
  verifiedIdentity,
  webSettings,
} from "../session";

const headers = {
  "cache-control": "no-store",
  "referrer-policy": "no-referrer",
};
type Context = { params: Promise<{ action: string }> };

function redirect(url: URL) {
  return NextResponse.redirect(url, { status: 303, headers });
}

function error(status: number) {
  return NextResponse.json(
    { error: "Authentication request could not be completed" },
    { status, headers },
  );
}

export async function POST(request: NextRequest, { params }: Context) {
  const { action } = await params;
  if (action !== "login" && action !== "logout") return error(404);
  try {
    const settings = webSettings();
    if (request.headers.get("origin") !== settings.origin.origin)
      return error(403);
    discardFlow(request.cookies.get(loginCookie)?.value);
    if (action === "logout") {
      revoke(request.cookies.get(sessionCookie)?.value);
      let target = settings.origin;
      try {
        target = buildEndSessionUrl(await provider(settings), {
          client_id: "slot-web",
          post_logout_redirect_uri: settings.origin.href,
        });
      } catch {
        // Local session invalidation does not depend on provider availability.
      }
      const response = redirect(target);
      response.cookies.set(sessionCookie, "", { ...cookieOptions, maxAge: 0 });
      response.cookies.set(loginCookie, "", { ...cookieOptions, maxAge: 0 });
      return response;
    }
    const flow = await begin(
      await provider(settings),
      new URL("/auth/callback", settings.origin).href,
    );
    const response = redirect(flow.url);
    response.cookies.set(loginCookie, flow.key, {
      ...cookieOptions,
      maxAge: loginLifetime,
    });
    return response;
  } catch {
    return error(503);
  }
}

export async function GET(request: NextRequest, { params }: Context) {
  const { action } = await params;
  if (action === "session") {
    try {
      const identity = await verifiedIdentity(
        request.cookies.get(sessionCookie)?.value,
      );
      return identity ? NextResponse.json(identity, { headers }) : error(401);
    } catch {
      return error(503);
    }
  }
  if (action !== "callback") return error(404);

  let settings: ReturnType<typeof webSettings>;
  try {
    settings = webSettings();
  } catch {
    return error(503);
  }
  let response: NextResponse;
  try {
    const callback = new URL("/auth/callback", settings.origin);
    callback.search = request.nextUrl.search;
    const session = await finish(
      await provider(settings),
      callback,
      request.cookies.get(loginCookie)?.value,
    );
    revoke(request.cookies.get(sessionCookie)?.value);
    response = redirect(new URL("/account", settings.origin));
    response.cookies.set(sessionCookie, session.key, {
      ...cookieOptions,
      maxAge: session.seconds,
    });
  } catch {
    response = redirect(new URL("/account?login=failed", settings.origin));
  }
  response.cookies.set(loginCookie, "", { ...cookieOptions, maxAge: 0 });
  return response;
}
