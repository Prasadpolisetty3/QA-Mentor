"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { learnerApi, ApiError } from "@/lib/api/client";
import type { PracticeResult } from "@/types/api";
import { ContentSection, PageHeading, StatePanel } from "@/components/ui/primitives";

type Exercise = {
  title: string;
  badge: string;
  objective: string;
  scenario: string;
  prompt: string;
  starter: string;
  checklist: string[];
};

const exercises: Record<string, Exercise> = {
  "test-design": {
    title: "Boundary-focused test design",
    badge: "QA FOUNDATIONS",
    objective: "Turn a requirement into repeatable tests with clear expected results.",
    scenario: "An account form accepts whole-number ages from 18 through 65, inclusive.",
    prompt: "Write a compact set of test cases that covers valid and invalid partitions, both boundaries, and the expected user-visible result.",
    starter: "Scenario | Input | Expected result\n\n",
    checklist: ["Use 17, 18, 65 and 66", "Cover valid and invalid partitions", "State the expected behavior", "Make each test repeatable"],
  },
  python: {
    title: "Python test-result utility",
    badge: "PYTHON · PYTEST",
    objective: "Write a small reusable function that processes test results.",
    scenario: "A report is a list of dictionaries with name and passed fields.",
    prompt: "Write failed_test_names(results). Return the names of failed tests. An empty list should return an empty list. Do not print or mutate the input.",
    starter: "def failed_test_names(results):\n    # Return failed test names.\n    pass\n",
    checklist: ["Valid Python syntax", "Defines a reusable function", "Processes each result", "Checks the passed field", "Returns failed test names"],
  },
  playwright: {
    title: "Playwright checkout smoke test",
    badge: "PYTHON · PLAYWRIGHT",
    objective: "Draft a stable browser check using accessible user-facing locators.",
    scenario: "The checkout page has a labelled email field, a Sign in button and then an Order review heading.",
    prompt: "Draft a pytest-Playwright test for the successful journey. Assert the visible result and avoid fixed sleeps.",
    starter: "def test_checkout_reaches_order_review(page):\n    # Locate fields by role or label.\n    # Enter test details and submit.\n    # Assert the Order review heading is visible.\n    pass\n",
    checklist: ["Valid Python syntax", "Uses an accessible locator", "Enters data and clicks", "Asserts the visible result", "Avoids fixed sleeps"],
  },
  api: {
    title: "Order API risk review",
    badge: "API TEST DESIGN",
    objective: "Plan positive, negative, contract, authorization and retry checks.",
    scenario: "A service accepts POST /orders with product IDs and quantities.",
    prompt: "Specify checks for success, invalid input, response contract, authorization, and safe retry behavior. Include expected status codes and evidence to capture.",
    starter: "Positive case:\nNegative case:\nContract checks:\nAuthorization:\nRetry / idempotency:\nEvidence:\n",
    checklist: ["Successful status and order ID", "Invalid-input case", "Response fields and types", "Authorization or permission case", "Retry and duplicate-order risk"],
  },
  sql: {
    title: "Sales query sandbox",
    badge: "SQL · READ-ONLY TRAINING DATA",
    objective: "Validate an aggregate query without touching application tables.",
    scenario: "The isolated training_sales table contains order_id, region, product, units and unit_price.",
    prompt: "Write a SELECT that returns one row per region and revenue = units × unit_price, ordered from highest revenue to lowest.",
    starter: "SELECT region,\n       SUM(units * unit_price) AS revenue\nFROM training_sales\nGROUP BY region\nORDER BY revenue DESC;",
    checklist: ["Read-only query", "Groups by region", "Calculates revenue", "Orders results by revenue"],
  },
};

export function PracticeWorkspace({ exerciseId }: { exerciseId: string }) {
  const exercise = exercises[exerciseId];
  const [draft, setDraft] = useState(exercise?.starter ?? "");
  const [review, setReview] = useState<PracticeResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const isSupportedId = Boolean(exercise);

  const title = useMemo(() => exercise?.title ?? "Practical exercise", [exercise]);
  if (!exercise) {
    return (
      <>
        <PageHeading title="Practical exercise" description="Open an exercise from the QA practice library." />
        <StatePanel title="This exercise is not available in the current QA practice library">
          No exercise definition was found for this route. No requirements or rubric have been invented.
        </StatePanel>
        <div className="module-shortcuts">
          {Object.entries(exercises).map(([id, item]) => <Link key={id} href={"/practice/" + id}>{item.title}</Link>)}
        </div>
      </>
    );
  }

  async function requestReview() {
    if (!draft.trim() || busy) return;
    setBusy(true);
    setError(null);
    setReview(null);
    try {
      const result = await learnerApi.checkPractice({
        exercise_id: exerciseId,
        topic_id: null,
        response: draft,
      });
      setReview(result);
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : "The review service is unavailable.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeading
        title={title}
        description={exercise.objective}
        breadcrumbs={[{ label: "Practice", href: "/practice/test-design" }, { label: title }]}
        actions={<span className="preview-label">{exercise.badge}</span>}
      />
      <div className="practice-layout">
        <main className="practice-main">
          <section className="surface-panel">
            <span className="eyebrow">SCENARIO</span>
            <p className="practice-scenario">{exercise.scenario}</p>
            <p>{exercise.prompt}</p>
          </section>

          <ContentSection title="Your work" description="Drafts remain in this page only; they are not autosaved.">
            <label className="form-field">
              <span className="visually-hidden">Your solution</span>
              <textarea className="practice-editor" value={draft} onChange={(event) => setDraft(event.target.value)} spellCheck={false} />
            </label>
            <p className="form-help">Your draft is not saved until the protected backend supports authenticated submissions.</p>
            <button className="button" type="button" onClick={requestReview} disabled={busy || !draft.trim()}>
              {busy ? "Requesting review…" : "Request backend review"}
            </button>
            {error && <StatePanel title="Review was not completed" tone="warning"><p>{error}</p></StatePanel>}
            {review && (
              <section className="review-result" aria-live="polite">
                <h2>Backend review result</h2>
                <p><strong>{review.score}%</strong> · {review.passed ? "Rubric passed" : "Revision required"} · pass standard {review.pass_mark}%</p>
                <ul>{review.feedback.map((item) => <li key={item.criterion}><strong>{item.criterion}:</strong> {item.guidance}</li>)}</ul>
                {review.execution_note && <p className="form-help">{review.execution_note}</p>}
              </section>
            )}
          </ContentSection>

          <ContentSection title="Exercise review checklist">
            <ul className="checklist">{exercise.checklist.map((item) => <li key={item}>{item}</li>)}</ul>
            <StatePanel title="This checklist is not a mastery award">
              Final scoring and practical mastery are determined by the backend. No frontend-only mastery decision is made.
            </StatePanel>
          </ContentSection>

          <ContentSection title="Evidence and submission history">
            <StatePanel title="Evidence upload and submission history are not connected">
              The backend has no evidence upload or exercise submission-history endpoint. Upload controls are not enabled.
            </StatePanel>
            <p className="evidence-policy">
              Approved evidence allowlist: PNG, JPG, JPEG, WEBP, PDF, TXT, LOG, MD, CSV, JSON, PY, TS, JS and SQL.
              Limits remain 10 MiB per file, 20 files and 50 MiB per revision, 1 GiB per learner.
            </p>
          </ContentSection>
        </main>

        <aside className="practice-aside">
          <div className="surface-panel">
            <span className="eyebrow">QA PRACTICE LIBRARY</span>
            <h2>Choose another exercise</h2>
            <nav className="exercise-links" aria-label="Practical exercises">
              {Object.entries(exercises).map(([id, item]) => (
                <Link key={id} href={"/practice/" + id} aria-current={id === exerciseId ? "page" : undefined}>
                  <span>{item.title}</span><span aria-hidden="true">→</span>
                </Link>
              ))}
            </nav>
          </div>
          <StatePanel title="Backend review access">
            Review submissions require learner authentication. The current API denies them until authentication and role checks are implemented.
          </StatePanel>
        </aside>
      </div>
    </>
  );
}
