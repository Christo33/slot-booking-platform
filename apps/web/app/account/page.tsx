import { cookies } from "next/headers";
import { sessionCookie, verifiedIdentity } from "../auth/session";

export default async function Account({
  searchParams,
}: {
  searchParams: Promise<{ login?: string }>;
}) {
  const params = await searchParams;
  const session = (await cookies()).get(sessionCookie)?.value;
  let signedIn = false;
  let unavailable = false;
  try {
    signedIn = !!(await verifiedIdentity(session));
  } catch {
    unavailable = true;
  }
  return (
    <section>
      <h1>Account</h1>
      {process.env.GUEST_TENANT_ID && (
        <p>
          <a href="/guest">Verify email as a guest</a>
        </p>
      )}
      {params.login === "failed" && (
        <p role="alert">Sign-in could not be completed. Please try again.</p>
      )}
      {unavailable && (
        <p role="alert">Account verification is currently unavailable.</p>
      )}
      {signedIn ? (
        <p role="status">Signed in. Workspace access is managed separately.</p>
      ) : (
        <p role="status">
          {session && !unavailable
            ? "Your session expired. Sign in again."
            : "Sign in through the identity provider."}
        </p>
      )}
      {signedIn || (session && unavailable) ? (
        <form method="post" action="/auth/logout">
          <button type="submit">Sign out</button>
        </form>
      ) : (
        <form method="post" action="/auth/login">
          <button type="submit">Sign in</button>
        </form>
      )}
    </section>
  );
}
