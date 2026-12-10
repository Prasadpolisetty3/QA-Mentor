import { PageHeading, StatePanel } from "@/components/ui/primitives";

export function CourseOverview() {
  return (
    <>
      <PageHeading
        title="QA Engineering programme"
        description="A structured 30-day programme across nine modules, designed around six hours of study each day."
      />
      <div className="content-stack">
        <section className="course-summary surface-panel">
          <span className="eyebrow">PROGRAMME PURPOSE</span>
          <h2>Build practical QA Engineering capability.</h2>
          <p>
            Develop the knowledge and habits to analyse requirements, design useful tests,
            automate reliable checks, communicate defects and support release decisions.
          </p>
          <div className="metadata-row"><span>9 modules</span><span>30 study days</span><span>6 hours per day</span></div>
        </section>

        <section className="course-outcomes">
          <h2>What the programme develops</h2>
          <ul>
            <li>Testing foundations, lifecycle thinking and risk-based test design.</li>
            <li>Python, pytest and maintainable browser automation.</li>
            <li>API, SQL, integration and release-readiness validation.</li>
            <li>Defect communication, evidence and professional reflection.</li>
          </ul>
        </section>

        <section>
          <div className="section-heading">
            <h2>Module directory</h2>
            <p>Each module opens on its own route.</p>
          </div>
          <StatePanel title="Module summaries are not available from the current API">
            The only public curriculum endpoint sends full lesson bodies, not module summaries. This page does not call it,
            so it will not load every lesson just to show an overview. The separate module routes are ready for focused catalogue data.
          </StatePanel>
          <div className="module-shortcuts">
            <a href="/course/fundamentals">Fundamentals module <span aria-hidden="true">→</span></a>
            <a href="/course/python">Python module <span aria-hidden="true">→</span></a>
          </div>
        </section>
        <StatePanel title="Overall progress is not available">
          Course progress will appear only when returned by the authenticated learner API.
        </StatePanel>
      </div>
    </>
  );
}
