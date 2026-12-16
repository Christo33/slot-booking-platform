import type { Readiness } from "../contracts";

export function isReadiness(value: unknown): value is Readiness {
  if (
    !value ||
    typeof value !== "object" ||
    !("status" in value) ||
    !("database" in value)
  ) {
    return false;
  }
  return (
    (value.status === "ready" &&
      (value.database === "reachable" ||
        value.database === "not_configured")) ||
    (value.status === "unavailable" && value.database === "unreachable")
  );
}
