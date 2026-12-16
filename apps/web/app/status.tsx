import { readServiceStatus } from "./readiness";

export default async function Status() {
  let message: string;
  try {
    const result = await readServiceStatus();
    message =
      result.status === "unavailable"
        ? "Service unavailable. The configured database could not be reached."
        : result.database === "reachable"
          ? "API connected. Database connection verified."
          : "API connected. Database is unconfigured.";
  } catch {
    message = "Service connection could not be verified. Try again.";
  }
  return (
    <div className="connection">
      <p role="status">{message}</p>
      <form action="/" method="get">
        <button type="submit">Check connection</button>
      </form>
    </div>
  );
}
