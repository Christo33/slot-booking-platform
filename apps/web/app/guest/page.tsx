import { cookies } from "next/headers";
import {
  guestCookie,
  guestRequest,
  pending,
  proofCookie,
  webGuestSettings,
} from "./server";

const messages: Record<string, string> = {
  sent: "If a code can be sent, check your email. Delivery may take a moment.",
  invalid: "Verification did not succeed. Check your email or start again.",
  cooldown: "Please wait before requesting another code.",
  unavailable: "Verification is temporarily unavailable. Try again.",
  ended: "Your guest session ended.",
};

export default async function GuestPage({
  searchParams,
}: {
  searchParams: Promise<{ result?: string }>;
}) {
  const values = await cookies();
  const token = values.get(guestCookie)?.value;
  const flow = pending(values.get(proofCookie)?.value);
  const { result } = await searchParams;
  let active = false;
  let unavailable = false;
  let enabled = false;
  try {
    webGuestSettings();
    enabled = true;
    if (token) {
      const response = await guestRequest("session", undefined, token);
      active = response.ok && (await response.json()).kind === "guest";
      unavailable = !response.ok && response.status !== 401;
    }
  } catch {
    unavailable = true;
  }
  const notice =
    result && Object.hasOwn(messages, result) ? messages[result] : undefined;
  return (
    <section>
      <h1>Guest verification</h1>
      {notice && <p role="status">{notice}</p>}
      {unavailable && (
        <p role="alert">Guest verification is currently unavailable.</p>
      )}
      {active ? (
        <p role="status">
          Email verified. Your limited guest session is active.
        </p>
      ) : (
        <>
          {token && !unavailable && (
            <p role="status">
              Your guest session expired. Verify your email again.
            </p>
          )}
          {enabled && flow && (
            <>
              <form method="post" action="/guest/action">
                <input type="hidden" name="action" value="verify" />
                <label htmlFor="guest-code">Six-digit code</label>
                <input
                  id="guest-code"
                  name="otp"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  autoComplete="one-time-code"
                  required
                />
                <button type="submit">Verify code</button>
              </form>
              <p>
                Resend is available after{" "}
                <time dateTime={new Date(flow.resendAt).toISOString()}>
                  {new Date(flow.resendAt).toISOString().slice(11, 19)} UTC
                </time>
                .
              </p>
              <form method="post" action="/guest/action">
                <button type="submit" name="action" value="resend">
                  Resend code
                </button>
              </form>
            </>
          )}
          {enabled && (
            <form method="post" action="/guest/action">
              <input type="hidden" name="action" value="request" />
              <label htmlFor="guest-email">Email address</label>
              <input
                id="guest-email"
                name="destination"
                type="email"
                maxLength={254}
                autoComplete="email"
                required
              />
              <button type="submit">Send code</button>
            </form>
          )}
        </>
      )}
      {token && (
        <form method="post" action="/guest/action">
          <button type="submit" name="action" value="logout">
            End guest session
          </button>
        </form>
      )}
      <p>
        <a href="/account">Registered account</a>
      </p>
    </section>
  );
}
