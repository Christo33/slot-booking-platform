import { apiEndpoint } from "../../../../../libs/config";
import { fetchReadiness } from "../../../../../libs/validation/readiness";

export const dynamic = "force-dynamic";

export async function GET() {
  const headers = { "cache-control": "no-store" };
  try {
    const origin = apiEndpoint(
      process.env.API_ORIGIN ?? "http://127.0.0.1:4000",
    );
    const state = await fetchReadiness(new URL("/ready", origin).href);
    return Response.json(state, {
      status: state.status === "ready" ? 200 : 503,
      headers,
    });
  } catch {
    return Response.json(
      { error: "API status could not be verified" },
      { status: 502, headers },
    );
  }
}
