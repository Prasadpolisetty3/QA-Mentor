# QA Mentor AI — Project Roadmap

**Updated:** 2026-12-09 (Europe/London)  
**Root:** PROJECT_ROOT

| Phase | Status | Dependencies | Acceptance criteria / remaining work |
|---|---|---|---|
| Step 2 — Requirements and architecture | Approved design | Product scope | Local-first architecture, shared FastAPI, separate frontends, SQL Server boundaries documented. |
| Step 3 — Knowledge Engine / Day 1 | Approved design | Curriculum decisions | Classroom-quality Day 1, nine modules/30 days, six-hour daily commitment. Align implemented 10-item legacy page with 12-item approved assessment. |
| Step 4 — Practical Engineering Engine | Approved design | Exercise/rubric/evidence decisions | Deterministic review/mastery, versioned exercises, evidence controls. Use 100/100 mastery with critical/evidence/safety/independent-review gates; source/tests updated, pending DB constraint application. |
| Step 5 — Separate Admin Dashboard | Approved design | Admin product scope | Separate frontend, role separation, audit, immutable publishing. |
| Phase 6.1 — Admin frontend | Implemented UI foundation; prior typecheck/build reported passed | Next.js 15 stack | Dedicated app/manifest/routes/port 5195. No real authentication or backend functionality. |
| Phase 6.2.1 — Environment audit | Prior audit performed; latest service state blocked | Windows/SQL access | Current elevated service inspection still needed; no configuration change. |
| Phase 6.2.2 — Schema design | Approved | Steps 2–5 | Version-safe schema and explicit source FKs. |
| Phase 6.2.3 — Migration tooling | Implemented; prior Python compile/scoring tests passed | Existing D: Python venv | Alembic 1.20.1; inspect current dependencies before changing. |
| Phase 6.2.4 — DB create/apply migrations | Reported complete, live state unverified | SQL Server access and backup | Prior report says target created and upgrade reached c8277ab4d19e. Do not infer current state. |
| Phase 6.2.5 — 100% threshold alignment | Source/tests updated and passed; migration authored but not applied | SQL Server verification and inspection of existing assessment rows | Review d94f5a2c1000 after live state is verified; no DB update now. |
| Phase 6.2 post-migration verification | Blocked/pending | Authorized read-only Shared Memory access | Verify QAMentorAI_QA online, qa schema, both revisions, object counts, constraints/indexes/triggers, quotas and lock isolation. Confirm QAMentorAI untouched. Re-run backup VERIFYONLY. |
| Phase 6.3 — FastAPI integration | Next development milestone; not started | Approval; safe startup plan; preferably DB verification | Remove startup DDL/seeding; safe session/readiness; repositories/services/routes; preserve target guard; add DB-independent tests. Never start API until unsafe startup is removed/reviewed. |
| Phase 6.4 — Authentication and authorization | Not started | Session/identity design; Phase 6.3 boundaries | Secure login/session lifecycle, server-side RBAC, multi-role users, no public registration, reviewer assignment restrictions, audit. |
| Phase 6.5 — Learner API integration | Not started | Auth, repositories, published content seed | Lesson-specific content, progress, assessments, practice submission, ownership checks; 12 questions, 100% threshold, version integrity, deterministic grading. |
| Phase 6.6 — Admin API integration | Not started | Auth/RBAC, audit, immutable authoring workflow | Admin/reviewer routes, separate permissions, content draft/publish versions, submission review and settings. |
| Phase 6.7 — Evidence handling | Not started | Ownership model, storage/backup design | Allowlist/signatures, 10 MiB/file, 20 files/50 MiB revision, 1 GiB/learner, safe paths, secure download, quota/concurrency checks, file+DB recovery. |
| Phase 6.8 — AI mentor | Disabled/not started | Current official terms/privacy approval and scoped retrieval | Mock responses meanwhile; lesson-specific context; never send full curriculum; no secrets in normal DB tables. |

## Milestone workflow

Before each code milestone: inspect exact files and tests, define bounded scope, back up where appropriate, implement only approved behavior, verify using relevant tests, report changed files and actual evidence. No arbitrary dependency upgrades, database modification, server startup, or destructive work.
