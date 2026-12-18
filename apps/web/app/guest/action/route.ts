import {
  guestCredential,
  guestReceipt,
} from "../../../../../libs/validation/guest";
import { NextRequest, NextResponse } from "next/server";
import {
  forget,
  guestCookie,
  guestCookies,
  guestRequest,
  pending,
  proofCookie,
  save,
  webGuestSettings,
} from "../server";

export async function POST(request: NextRequest) {
  let origin: URL;
  try {
    origin = webGuestSettings().origin;
  } catch {
    return new NextResponse(null, { status: 503 });
  }
  if (request.headers.get("origin") !== origin.origin)
    return new NextResponse(null, { status: 403 });
  if (
    !request.headers
      .get("content-type")
      ?.startsWith("application/x-www-form-urlencoded")
  ) {
    return new NextResponse(null, { status: 415 });
  }

  const go = (message?: string) =>
    NextResponse.redirect(
      new URL(message ? "/guest?result=" + message : "/guest", origin),
      {
        status: 303,
        headers: {
          "cache-control": "no-store",
          "referrer-policy": "no-referrer",
        },
      },
    );
  const key = request.cookies.get(proofCookie)?.value;
  const token = request.cookies.get(guestCookie)?.value;
  try {
    const length = Number(request.headers.get("content-length"));
    if (!Number.isInteger(length) || length <= 0 || length > 4096)
      return new NextResponse(null, { status: 413 });
    const form = await request.formData();
    const action = form.get("action");
    const flow = pending(key);
    if (action === "logout") {
      if (
        token &&
        !(await guestRequest("session", undefined, token, "DELETE")).ok
      )
        return go("unavailable");
      forget(key);
      const response = go("ended");
      response.cookies.set(guestCookie, "", { ...guestCookies, maxAge: 0 });
      response.cookies.set(proofCookie, "", { ...guestCookies, maxAge: 0 });
      return response;
    }
    if (action === "verify") {
      if (!flow) return go("invalid");
      const otp = form.get("otp");
      if (typeof otp !== "string" || !/^\d{6}$/.test(otp)) return go("invalid");
      const result = await guestRequest("verify", {
        challengeId: flow.challengeId,
        destination: flow.destination,
        otp,
      });
      if (!result.ok)
        return go(result.status === 401 ? "invalid" : "unavailable");
      const session = await result.json();
      if (!guestCredential(session)) return go("unavailable");
      if (token)
        await guestRequest("session", undefined, token, "DELETE").catch(
          () => {},
        );
      forget(key);
      const response = go();
      response.cookies.set(guestCookie, session.accessToken, {
        ...guestCookies,
        maxAge: Math.max(
          0,
          Math.min(
            1800,
            Math.floor((Date.parse(session.expiresAt) - Date.now()) / 1000),
          ),
        ),
      });
      response.cookies.set(proofCookie, "", { ...guestCookies, maxAge: 0 });
      return response;
    }
    if (action !== "request" && action !== "resend") return go("invalid");
    if (action === "resend" && (!flow || Date.now() < flow.resendAt))
      return go("cooldown");
    const destination =
      action === "resend" ? flow?.destination : form.get("destination");
    if (typeof destination !== "string" || destination.length > 254)
      return go("invalid");
    const result =
      action === "resend"
        ? await guestRequest("challenges/resend", {
            destination,
            challengeId: flow!.challengeId,
          })
        : await guestRequest("challenges", {
            destination,
            channel: "email",
            purpose: "guest",
          });
    if (!result.ok)
      return go(result.status === 400 ? "invalid" : "unavailable");
    const receipt = await result.json();
    if (!guestReceipt(receipt)) return go("unavailable");
    forget(key);
    const proof = save({
      destination,
      challengeId: receipt.challengeId,
      expiresAt: Date.parse(receipt.expiresAt),
      resendAt: Date.now() + 60000,
    });
    const response = go("sent");
    response.cookies.set(proofCookie, proof, { ...guestCookies, maxAge: 300 });
    return response;
  } catch {
    return go("unavailable");
  }
}
