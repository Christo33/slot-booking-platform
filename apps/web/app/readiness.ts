import { apiEndpoint } from "../../../libs/config";
import { fetchReadiness } from "../../../libs/validation/readiness";

export function readServiceStatus() {
  const origin = apiEndpoint(process.env.API_ORIGIN ?? "http://127.0.0.1:4000");
  return fetchReadiness(new URL("/ready", origin).href);
}
