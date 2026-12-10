import Link from "next/link";
import { ActionLink, ContentSection, PageHeading, StatePanel } from "@/components/ui/primitives";

function dayNumber(slug: string) {
  const match = slug.match(/day-?(\d+)/i);
  return match ? Number(match[1]) : null;
}

export function LessonPage({
  moduleSlug,
  lessonSlug,
}: {
  moduleSlug: string;
  lessonSlug: string;
}) {
  const day = dayNumber(lessonSlug);
  const lessonTitle = day === 1
    ? "Testing foundations and SDLC"
    : lessonSlug.split("-").map((part) => part[0]?.toUpperCase() + part.slice(1)).join(" ");
  const topicId = day === null ? lessonSlug : "day-" + String(day).padStart(2, "0");
  const prior = day && day > 1 ? "day-" + String(day - 1).padStart(2, "0") : null;
  const next = day && day < 30 ? "day-" + String(day + 1).padStart(2, "0") : null;

  return (
    <>
      <PageHeading
        title={lessonTitle}
        description={day ? "Day " + day + " · focused lesson page" : "Focused lesson page"}
        breadcrumbs={[
          { label: "Course", href: "/course" },
          { label: moduleSlug, href: "/course/" + moduleSlug },
          { label: lessonSlug },
        ]}
        actions={<span className="preview-label">LESSON CONTENT NOT CONNECTED</span>}
      />
      <div className="lesson-layout">
        <article className="lesson-reading">
          <div className="lesson-status-line metadata-row">
            <span>Lesson ID: {topicId}</span>
            <span>Prerequisites are not currently retrievable</span>
          </div>
          <div className="lesson-block">
            <h2>Lesson content</h2>
            <StatePanel title="A lesson-specific content endpoint is required">
              FastAPI currently exposes only a full-curriculum endpoint that includes every lesson body.
              This route does not call it or send unrelated lessons to the browser. The approved lesson content remains in the backend source.
            </StatePanel>
          </div>
          <ContentSection title="Learning objectives">
            <StatePanel title="Objectives will load with this lesson version">
              No objective text is fabricated while the focused lesson API is unavailable.
            </StatePanel>
          </ContentSection>
          <ContentSection title="Teaching blocks">
            <div className="teaching-block-list">
              {["Step-by-step explanation", "Worked QA example", "Technical example", "Knowledge checkpoint", "Learner practice", "Lesson summary"].map((item) => (
                <div className="teaching-block-row" key={item}><span>{item}</span><span>Awaiting lesson content</span></div>
              ))}
            </div>
          </ContentSection>
          <div className="lesson-context-actions">
            <Link className="button button-secondary" href={"/mentor?context=lesson:" + encodeURIComponent(topicId)}>Ask the Mentor about this lesson</Link>
            <ActionLink href="/practice/test-design">Open a QA practice exercise</ActionLink>
          </div>
          <nav className="lesson-navigation" aria-label="Lesson navigation">
            {prior ? <Link className="button button-secondary" href={"/course/" + moduleSlug + "/" + prior}>Previous lesson</Link> : <span />}
            {next ? <Link className="button" href={"/course/" + moduleSlug + "/" + next}>Next lesson</Link> : <Link className="button button-secondary" href={"/course/" + moduleSlug}>Back to module</Link>}
          </nav>
        </article>
        <aside className="lesson-aside">
          <div className="surface-panel">
            <span className="eyebrow">LESSON SUPPORT</span>
            <h2>Learn, practise, check</h2>
            <p>Lesson content, checkpoints and progress will be connected to the published lesson version.</p>
            <ol>
              <li>Read the explanation and example.</li>
              <li>Try the guided practice.</li>
              <li>Use the assessment to check understanding.</li>
            </ol>
          </div>
        </aside>
      </div>
    </>
  );
}
