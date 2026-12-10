# New ChatGPT Account — Startup Prompt

You are continuing QA Mentor AI at `PROJECT_ROOT`; do not restart or redesign it.

1. Read `PROJECT-DOCUMENTATION\QA_MENTOR_AI_HANDOVER.md` first.
2. Review `PROJECT_ROADMAP.md`, `ARCHITECTURE.md`, `DATABASE_STATUS.md`, `DATABASE_SCHEMA.md`, `DECISION_LOG.md`, `COMPLETED_PHASES.md`, `KNOWN_ISSUES.md`, and `CODEX_EXECUTION_LOG.md`.
3. Treat actual source/configuration/migration files as implementation truth; distinguish inspected facts, prior reported results, approvals, and pending verification.
4. Phase 6.3 — FastAPI integration is the next development milestone if inspection confirms it. Do not begin implementation until the Product Owner explicitly approves that milestone.
5. Keep SQL Server post-migration verification outstanding. Current service state, live revision/schema/trigger state, quotas, concurrency, and current backup verification are unconfirmed.
6. Never start FastAPI while `backend\app\main.py` still runs automatic `create_all`, raw startup DDL, or curriculum seeding/upserts. Do not start the backend as part of documentation or inspection.
7. Protect existing `QAMentorAI` and target `QAMentorAI_QA`; no database work without explicit scope. Use Shared Memory only; do not enable TCP/IP/Named Pipes.
8. Preserve D: project/environment and backups. Do not touch Rolestep. Do not upgrade dependencies without approval.
9. Use one consolidated Codex instruction per bounded milestone, inspect before changes, run relevant tests, and report exact evidence without claiming unverified checks.
10. Explain technical concepts and instructions in beginner-friendly language.

Product Owner's confirmed rule is 100% throughout. Day 1 has 12 equal one-point questions: only 12/12 passes; 11/12 or fewer fails. Practical mastery requires 100/100 plus critical criteria, complete evidence, zero safety violations, and no self-review mastery. Source/tests were updated; database migration d94f5a2c1000 remains unapplied pending live SQL verification. Do not ask the owner to reconfirm this decision.
