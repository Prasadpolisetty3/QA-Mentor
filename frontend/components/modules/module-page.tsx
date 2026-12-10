import Link from "next/link";
import { PageHeading, StatePanel } from "@/components/ui/primitives";

function titleFromSlug(slug: string) {
  const known: Record<string, string> = {
    fundamentals: "Fundamentals",
    python: "Python",
  };
  if (known[slug]) return known[slug];
  return slug.split("-").filter(Boolean).map((part) =>
    part.length <= 3 ? part.toUpperCase() : part[0].toUpperCase() + part.slice(1)
  ).join(" ");
}

export function ModulePage({ moduleSlug }: { moduleSlug: string }) {
  const title = titleFromSlug(moduleSlug);
  return (
    <>
      <PageHeading
        title={title}
        description="Module objectives, prerequisites, lessons, practical exercises and assessment information."
        breadcrumbs={[{ label: "Course", href: "/course" }, { label: title }]}
      />
      <div className="content-stack">
        <StatePanel title="Module catalogue data is unavailable">
          FastAPI currently has no module-summary route. This page does not infer objectives, prerequisites,
          lesson statuses or progress from unrelated curriculum records.
        </StatePanel>
        <div className="panel-grid">
          <section className="surface-panel">
            <span className="eyebrow">LEARNING OBJECTIVES</span>
            <h2>Objectives await the published module record</h2>
            <p>The route is ready to display the module's reviewed objectives when that API contract is available.</p>
          </section>
          <section className="surface-panel surface-subtle">
            <span className="eyebrow">PREREQUISITES</span>
            <h2>Prerequisite information is not loaded</h2>
            <p>No lesson or module prerequisite is being guessed on the frontend.</p>
          </section>
        </div>
        <section>
          <div className="section-heading"><h2>Lessons</h2><p>Each lesson has an individual page.</p></div>
          <StatePanel title="Lesson summaries are not available">
            The current API exposes a curriculum response containing full lesson content. It is not used here because a module page should retrieve summaries only.
          </StatePanel>
        </section>
        <div className="panel-grid">
          <section className="surface-panel">
            <h2>Practical exercises</h2>
            <p>Exercise assignments and their published versions are not exposed by the current backend API.</p>
          </section>
          <section className="surface-panel">
            <h2>Assessment</h2>
            <p>Assessment information becomes available through versioned assessment endpoints after authentication is implemented.</p>
          </section>
        </div>
        <div className="inline-actions">
          <Link className="button button-secondary" href="/course">Back to course overview</Link>
          <Link className="text-link" href="/practice/test-design">Open practical workspace</Link>
        </div>
      </div>
    </>
  );
}
