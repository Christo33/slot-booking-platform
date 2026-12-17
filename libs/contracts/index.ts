export interface Readiness {
  status: "ready" | "unavailable";
  database: "reachable" | "unreachable" | "not_configured";
}

export interface Liveness {
  status: "ok";
}

export interface ExternalIdentity {
  issuer: string;
  subject: string;
}

export interface GuestChallengeReceipt {
  challengeId: string;
  expiresAt: string;
  resendAfterSeconds: number;
}

export interface GuestCredential {
  accessToken: string;
  expiresAt: string;
}

export interface VerifiedGuestIdentity {
  kind: "guest";
  subject: string;
  expiresAt: string;
}
