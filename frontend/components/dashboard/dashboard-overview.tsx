"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { learnerApi, ApiError } from "@/lib/api/client";
import type { DashboardResponse } from "@/types/api";
import { ContentSection, PageHeading, StatePanel } from "@/components/ui/primitives";

export function DashboardOverview() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    learnerApi.dashboard()
      .then((response) => { if (active) setData(response); })
      .catch((reason: unknown) => {
        if (!active) return;
        setError(reason instanceof ApiError ? reason.message : "Learner progress is unavailable.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <>
      <PageHeading
        title="Your QA Engineering journey"
        description="A focused learning plan, built around the work QA engineers do."
      />
      <div className="content-stack dashboard-stack">
        <section className="dashboard-intro">
          <div className="dashboard-intro-copy">
            <h2>Make today’s study purposeful.</h2>
            <p>Build understanding, practise the work, then check what you can explain and apply.</p>
          </div>
          <div className="daily-commitment">
            <span className="commitment-label">Daily study commitment</span>
            <strong>6 hours</strong>
            <span>Nine modules across 30 study days</span>
          </div>
        </section>

        <div className="dashboard-priority-grid">
          <section className="content-section dashboard-learning">
            <header className="dashboard-section-heading">
              <div>
                <h2>Continue learning</h2>
                <p>Open the course or a module page to pick up your study.</p>
              </div>
            </header>
            <div className="dashboard-learning-panel">
              <h3>Browse the QA Engineering course</h3>
              <p>Module and lesson summaries are not currently available from a focused backend endpoint.</p>
              <div className="inline-actions">
                <Link className="button" href="/course">Browse course modules</Link>
                <Link className="dashboard-secondary-link" href="/course/fundamentals">Open Fundamentals</Link>
              </div>
            </div>
          </section>

          <section className="content-section dashboard-evidence">
            <header className="dashboard-section-heading">
              <div>
                <h2>Progress evidence</h2>
                <p>Only confirmed learner records are shown here.</p>
              </div>
            </header>
            <div className="dashboard-evidence-panel">
              {loading ? (
                <p aria-live="polite">Checking the learner record…</p>
              ) : data ? (
                <>
                  <div className="stat-list">
                    <div className="stat-item"><strong>{data.completed_topics}</strong><span>Completed lessons</span></div>
                    <div className="stat-item"><strong>{data.total_topics}</strong><span>Lessons in current record</span></div>
                    <div className="stat-item"><strong>{data.overall_progress}%</strong><span>Recorded progress</span></div>
                  </div>
                  <p className="dashboard-data-note">Progress returned by the connected learner API.</p>
                </>
              ) : (
                <div className="dashboard-evidence-empty" role="status">
                  <div className="evidence-status"><span aria-hidden="true" />Not connected</div>
                  <h3>Learner progress is unavailable</h3>
                  <p>{error || "No progress was returned. No learner statistics are being shown."}</p>
                </div>
              )}
            </div>
          </section>
        </div>

        <ContentSection title="Assessments and practical mastery" description="Completion and mastery remain backend decisions.">
          <StatePanel title="Assessment records unavailable">
            The learner API currently fails closed while authentication and normalized data mapping are pending.
            No assessment attempts or mastery status are assumed.
          </StatePanel>
        </ContentSection>

        <div className="dashboard-support-grid">
          <ContentSection title="Knowledge gaps" description="Identified from confirmed assessment feedback.">
            <StatePanel title="Knowledge gaps are not available yet">
              Assessment feedback is not connected, so no gaps are inferred or displayed.
            </StatePanel>
          </ContentSection>
          <ContentSection title="Revision suggestions" description="Targeted to confirmed learning needs.">
            <StatePanel title="Revision suggestions will appear here">
              No assessment feedback is available yet, so no revision plan is being assumed.
            </StatePanel>
          </ContentSection>
        </div>
      </div>
    </>
  );
}
