export interface Readiness {
  status: "ready" | "unavailable";
  database: "reachable" | "unreachable" | "not_configured";
}

export interface Liveness {
  status: "ok";
}
