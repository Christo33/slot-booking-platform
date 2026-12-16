import type { Readiness } from "../contracts";
import { isReadiness } from "./index";

export async function fetchReadiness(url: string): Promise<Readiness> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2500);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      cache: "no-store",
    });
    const payload: unknown = await response.json();
    if (
      !isReadiness(payload) ||
      (response.ok
        ? payload.status !== "ready"
        : response.status !== 503 || payload.status !== "unavailable")
    ) {
      throw new Error("Invalid readiness response");
    }
    return payload;
  } finally {
    clearTimeout(timeout);
  }
}
