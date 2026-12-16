import Status from "./status";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <>
      <h1>Service workspace</h1>
      <Status />
      <div className="sections">
        <section id="customer">
          <h2>Customer</h2>
          <p>Service search and reservations are planned for this workspace.</p>
        </section>
        <section id="provider">
          <h2>Provider</h2>
          <p>
            Resource schedules and service queues are planned for this
            workspace.
          </p>
        </section>
        <section id="administrator">
          <h2>Administrator</h2>
          <p>
            Tenant administration and policy review are planned for this
            workspace.
          </p>
        </section>
      </div>
    </>
  );
}
