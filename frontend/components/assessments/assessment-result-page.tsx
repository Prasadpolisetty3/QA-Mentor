import { PageHeading, StatePanel } from "@/components/ui/primitives";

export function AssessmentResultPage({ attemptId }: { attemptId: string }) {
  return (
    <>
      <PageHeading
        title="Assessment result"
        description="Scores and feedback must be retrieved from the confirmed attempt record."
        breadcrumbs={[{ label: "Assessment", href: "/assessment/day-01" }, { label: "Result" }]}
      />
      <div className="content-stack">
        <StatePanel title="Attempt retrieval is not implemented">
          The current backend returns a result when an assessment is submitted, but it does not expose a GET endpoint for a saved attempt.
          This route cannot verify an outcome using the attempt identifier alone.
        </StatePanel>
        <section className="surface-panel">
          <span className="eyebrow">ATTEMPT REFERENCE</span>
          <p className="attempt-reference">{attemptId}</p>
          <p>No score, pass/fail status, evidence, or revision advice is shown without a backend-confirmed attempt response.</p>
        </section>
      </div>
    </>
  );
}
