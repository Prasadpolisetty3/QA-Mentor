import { PageHeading, StatePanel } from "@/components/ui/primitives";

export function ProfilePage() {
  return (
    <>
      <PageHeading title="Learner profile" description="Account details and supported learning preferences." />
      <div className="content-stack">
        <StatePanel title="Profile service is not available">
          The current backend does not provide an authenticated learner profile endpoint. Personal details and preferences are not fabricated.
        </StatePanel>
        <section className="surface-panel">
          <h2>Account and privacy</h2>
          <p>Session management and profile preferences will be added when the backend identity contract is available.</p>
          <p className="form-help">No credentials, private learner data or account settings are stored in the browser.</p>
        </section>
      </div>
    </>
  );
}
