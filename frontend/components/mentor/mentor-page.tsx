import Link from "next/link";
import { PageHeading, StatePanel } from "@/components/ui/primitives";

export function MentorPage({ context }: { context?: string }) {
  return (
    <>
      <PageHeading
        title="Your Personal QA Mentor"
        description="Lesson, skill and practical context can guide focused feedback."
        breadcrumbs={context ? [{ label: "Mentor" }] : undefined}
      />
      <div className="content-stack">
        <section className="mentor-context surface-panel">
          <span className="eyebrow">CURRENT LEARNING CONTEXT</span>
          <p>{context ? context.replaceAll(":", " · ") : "Select a lesson or exercise to set the learning context."}</p>
        </section>
        <StatePanel title="Mentor conversations are not available">
          FastAPI does not currently expose a mentor or conversation endpoint. No conversation is created or persisted by this page.
        </StatePanel>
        <div className="panel-grid">
          <section className="surface-panel">
            <h2>Lesson-specific support</h2>
            <p>The approved design retrieves the current lesson or task context only. The full curriculum is never sent for each mentor request.</p>
          </section>
          <section className="surface-panel surface-subtle">
            <h2>Provider status</h2>
            <p>External Gemini calls remain disabled until privacy and provider data-use decisions are approved and the backend integration is ready.</p>
          </section>
        </div>
        <p className="form-help">Approved future provider: gemini-4-hydrogen. No frontend key or direct browser request is configured.</p>
        <Link className="text-link" href="/course">Return to the course</Link>
      </div>
    </>
  );
}
