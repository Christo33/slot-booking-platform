import { readServiceStatus } from "../../readiness";

export const dynamic = "force-dynamic";

export async function GET() {
  const headers = { "cache-control": "no-store" };
  try {
    const state = await readServiceStatus();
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
