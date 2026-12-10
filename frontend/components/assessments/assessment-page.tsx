"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { learnerApi, ApiError } from "@/lib/api/client";
import type { AssessmentResponse, AssessmentResult } from "@/types/api";
import { PageHeading, StatePanel } from "@/components/ui/primitives";

export function AssessmentPage({ assessmentId }: { assessmentId: string }) {
  const router = useRouter();
  const [assessment, setAssessment] = useState<AssessmentResponse | null>(null);
  const [answers, setAnswers] = useState<Array<number | undefined>>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [result, setResult] = useState<AssessmentResult | null>(null);

  useEffect(() => {
    let active = true;
    learnerApi.assessment(assessmentId)
      .then((response) => {
        if (!active) return;
        setAssessment(response);
        setAnswers(Array(response.questions.length).fill(undefined));
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof ApiError ? reason.message : "The assessment could not be loaded.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [assessmentId]);

  async function submit() {
    if (!assessment || answers.some((answer) => answer === undefined) || busy) return;
    setBusy(true);
    setError(null);
    try {
      const response = await learnerApi.submitAssessment(assessmentId, {
        answers: answers as number[],
        variant: assessment.variant,
      });
      setResult(response);
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : "The assessment submission failed.");
    } finally {
      setBusy(false);
    }
  }

  if (result) {
    return (
      <>
        <PageHeading title="Assessment submitted" description="This result was returned by the backend." />
        <section className="surface-panel result-panel">
          <span className="eyebrow">BACKEND-CONFIRMED RESULT</span>
          <p className="result-score">{result.score}%</p>
          <h2>{result.passed ? "Passed" : "Revision required"}</h2>
          <p>Passing standard: {result.pass_mark}%. Status: {result.progress_status}.</p>
          <div className="feedback-list">
            {result.feedback.map((item, index) => (
              <article key={index}>
                <h3>Question {index + 1} · {item.correct ? "Correct" : "Review"}</h3>
                <p>{item.explanation}</p>
              </article>
            ))}
          </div>
          <p className="form-help">Attempt ID: {result.attempt_id}. A separate result retrieval endpoint is not yet available.</p>
          <Link className="button button-secondary" href={"/assessment/results/" + encodeURIComponent(result.attempt_id)}>Open result route</Link>
        </section>
      </>
    );
  }

  const questionCount = assessment?.questions.length ?? (assessmentId === "day-01" ? 12 : null);
  const answered = answers.filter((answer) => answer !== undefined).length;

  return (
    <>
      <PageHeading
        title="Assessment"
        description="Versioned questions are loaded from the backend. Answer keys are not sent to the browser."
        breadcrumbs={[{ label: "Course", href: "/course" }, { label: "Assessment" }]}
      />
      <div className="content-stack">
        <section className="assessment-intro surface-panel">
          <div>
            <span className="eyebrow">OFFICIAL DAY 1 RULE</span>
            <h2>12 equally weighted questions</h2>
            <p>One point each. A score of 12/12 (100%) is required to pass. 11/12 or fewer is a fail.</p>
          </div>
          <span className="pass-standard">100% TO PASS</span>
        </section>

        {loading && <StatePanel title="Loading assessment">The request uses the existing versioned assessment endpoint.</StatePanel>}
        {error && <StatePanel title="Assessment unavailable" tone="warning"><p>{error}</p></StatePanel>}

        {assessment && (
          <>
            <div className="assessment-layout">
              <section className="question-list" aria-label="Assessment questions">
                {assessment.questions.map((question, index) => (
                  <article className="question-block" id={"question-" + (index + 1)} key={index}>
                    <div className="question-heading">
                      <span>Question {index + 1}</span>
                      <span>{answers[index] === undefined ? "Not answered" : "Answered"}</span>
                    </div>
                    <h2>{question.question}</h2>
                    <div className="answer-list">
                      {question.options.map((option, optionIndex) => (
                        <label className="answer-option" key={optionIndex}>
                          <input
                            type="radio"
                            name={"question-" + index}
                            checked={answers[index] === optionIndex}
                            onChange={() => setAnswers((current) => current.map((answer, i) => i === index ? optionIndex : answer))}
                          />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  </article>
                ))}
              </section>
              <aside className="question-nav">
                <strong>Question navigation</strong>
                <p className="form-help">{answered} of {assessment.questions.length} answered</p>
                <div className="question-nav-grid">
                  {assessment.questions.map((_, index) => (
                    <a href={"#question-" + (index + 1)} key={index} aria-label={"Go to question " + (index + 1)}>{index + 1}</a>
                  ))}
                </div>
              </aside>
            </div>
            <div className="assessment-actions">
              <button className="button" type="button" onClick={() => setReviewing((value) => !value)} aria-expanded={reviewing}>
                {reviewing ? "Hide answer review" : "Review answers"}
              </button>
              <button className="button button-secondary" type="button" onClick={submit} disabled={busy || answered !== assessment.questions.length}>
                {busy ? "Submitting…" : "Submit assessment"}
              </button>
            </div>
            {reviewing && (
              <StatePanel title="Answer review">
                {answered} of {assessment.questions.length} questions have a selected answer.
                Correct answers remain hidden until the backend permits post-attempt feedback.
              </StatePanel>
            )}
          </>
        )}

        {!loading && !error && !assessment && (
          <StatePanel title="No assessment was returned">
            {questionCount ? questionCount + " questions are expected for this Day 1 assessment." : "No question count is available for this assessment route."}
          </StatePanel>
        )}
      </div>
    </>
  );
}
