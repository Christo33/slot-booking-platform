import type {
  GuestChallengeReceipt,
  GuestCredential,
  VerifiedGuestIdentity,
} from "../contracts";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const date = (value: unknown) =>
  typeof value === "string" && Number.isFinite(Date.parse(value));

export function guestReceipt(input: unknown): input is GuestChallengeReceipt {
  return (
    !!input &&
    typeof input === "object" &&
    "challengeId" in input &&
    typeof input.challengeId === "string" &&
    uuid.test(input.challengeId) &&
    "expiresAt" in input &&
    date(input.expiresAt) &&
    "resendAfterSeconds" in input &&
    input.resendAfterSeconds === 60
  );
}

export function guestCredential(input: unknown): input is GuestCredential {
  return (
    !!input &&
    typeof input === "object" &&
    "accessToken" in input &&
    typeof input.accessToken === "string" &&
    /^guest_[A-Za-z0-9_-]{43}$/.test(input.accessToken) &&
    "expiresAt" in input &&
    date(input.expiresAt)
  );
}

export function guestIdentity(input: unknown): input is VerifiedGuestIdentity {
  return (
    !!input &&
    typeof input === "object" &&
    "kind" in input &&
    input.kind === "guest" &&
    "subject" in input &&
    typeof input.subject === "string" &&
    uuid.test(input.subject) &&
    "expiresAt" in input &&
    date(input.expiresAt)
  );
}

export function boundGuestToken(
  raw: string,
  binding: string,
  now: number,
): string | undefined {
  try {
    const value: unknown = JSON.parse(raw);
    if (
      value &&
      typeof value === "object" &&
      "binding" in value &&
      value.binding === binding &&
      "credential" in value &&
      guestCredential(value.credential) &&
      Date.parse(value.credential.expiresAt) > now
    )
      return value.credential.accessToken;
  } catch {
    // Invalid local storage never restores a session.
  }
}
