# QA Mentor AI — Master Handover

**Updated:** 2026-12-10 (Europe/London)
**Authoritative project:** PROJECT_ROOT  
**Backup root:** BACKUP_ROOT

## Product purpose

Build a professional local-first QA Engineering learning application for one owner initially, with eventual learner and reviewer support. It teaches with structured lessons, practical exercises, competency tracking, assessments, evidence submissions, rubric reviews, and a separate Admin interface. Core engines: Knowledge Engine, Practical Engineering Engine, Personal QA Mentor Engine. Keep the nine-module, 30-day curriculum and six-hour daily commitment; modules and individual lessons remain separate pages. Any AI retrieval is restricted to the current lesson/task, never the full curriculum per request.

## Actual project structure

- `frontend/`: learner Next.js App Router application, root route and global styles.
- `admin/`: separate Next.js App Router application, login UI, overview, shared admin shell, section placeholders, navigation/config.
- `backend/app/`: FastAPI legacy MVP, SQLAlchemy models/config/database, curriculum/lesson content, practice/scoring, plus normalized schema models.
- `backend/migrations/`: Alembic configuration and environment.
- `backend/migrations/versions/`: baseline `6fd20ddb05da`, security revision `c8277ab4d19e`, and pending 100% threshold revision `d94f5a2c1000` (not applied).
- `backend/tests/`: deterministic scoring tests.
- `database/`: SQL setup script.
- `migration-backups/`: package manifest/lockfile snapshots for the Next.js upgrade work.
- `PROJECT-DOCUMENTATION/`: this handover package.
- Root also contains README, .env.example, .gitignore, start.ps1.
- node_modules, .next, Python .venv/cache and generated files exist but are excluded from the source inventory.

No `.git` directory exists at project root. Branch, commit history, and Git working-tree status cannot be reported; there is no repository status to rely on.

## Environment and endpoints

- Windows; 8 GB RAM; keep project/dependencies/caches/build outputs on D: where practical; avoid unnecessary parallel builds.
- Python executable: `configured Python executable` (verified Python 3.14.8). Backend venv: `PROJECT_ROOT\backend\.venv`.
- Node executable: `configured Node.js executable` (verified Node v24.21.0).
- Separate Next.js 15 frontends, React 19, TypeScript 5.7 range; manifests declare Next ^15.2.0. Both lockfiles resolve Next 15.5.29, React 19.3.1, and React DOM 19.3.1 (read from package-lock.json). Learner uses `NEXT_PUBLIC_API_BASE_URL` with a 127.0.0.1:5192 fallback; Admin reads the same variable.
- Learner UI: `http://localhost:5191`; Admin UI: `http://localhost:5195`; intended API: `http://127.0.0.1:5192`.
- Frontend dev server last verified on 2026-12-08: root compiled and returned HTTP 200 with title “QA Mentor AI”. It was left running then; current process state has not been rechecked in this documentation task.

Backend environment variable names in `.env.example`: DATABASE_SERVER, DATABASE_NAME, DATABASE_DRIVER, DATABASE_ENCRYPT, DATABASE_TRUST_SERVER_CERTIFICATE, DATABASE_POOL_SIZE, DATABASE_MAX_OVERFLOW, FRONTEND_ORIGIN, ADMIN_ORIGIN, EXTERNAL_AI_ENABLED, MAX_AI_REQUESTS_PER_DAY. The private `.env` values were not read or copied into this handover.

## Architecture

Learner and Admin frontends are separate applications. Both are intended to call one FastAPI modular monolith. FastAPI alone may access SQL Server. SQL Server must stay local-only; TCP/IP and Named Pipes remain disabled. SQLAlchemy is the ORM; Alembic is the controlled schema migration mechanism; schema belongs in `qa`.

Draft lesson/exercise/assessment content is mutable; published versions and version-owned children are immutable. Corrections create new versions, and learning attempts/submissions retain version references. Runtime authorization must be server-side. No public registration. Reviewers are not administrators. External AI calls are disabled; development mentor responses should be clearly identified as mock/deterministic.

## Database separation and current status

- SQL Server instance: `LOCAL_SQL_INSTANCE`; previous successful local path: Shared Memory `lpc:LOCAL_SQL_INSTANCE`, Windows Integrated Authentication.
- Existing database `QAMentorAI`: must never be modified.
- New target `QAMentorAI_QA`: intended application DB.
- Prior execution reported database created and Alembic upgraded to `c8277ab4d19e_security_rules`. This is a reported result only, not current verification.
- Latest diagnostics: process account `LOCAL_SQL_INSTANCE\LOCAL_WINDOWS_USER`, non-elevated; service inspection denied; Shared Memory gave Windows error 5/login timeout.
- Current service state, live revision, object counts, trigger state, quota behavior, concurrency behavior, and latest backup verification remain unverified.
- Prior backup `BACKUP_ROOT\QA-Mentor-AI_20261207_205114\database\QAMentorAI_COPY_ONLY_20261207_205500_2cb3ce0f.bak` previously passed `RESTORE VERIFYONLY WITH CHECKSUM`; not a restore test. Another prior run observed the file at 6,148,096 bytes. Do not infer current validity from existence.

## Schema overview

Baseline migration defines 43 tables in schema `qa` plus Alembic version metadata: users/roles/permissions; courses/modules/lessons and immutable versions; skills/mappings/prerequisites; progress/attempts; exercises/submissions/revisions/evidence; reviewer assignments/reviews/rubric scores; assessment versions/questions/options/responses; settings, AI usage limits, audit/system events, skill evidence/mastery. Source-specific foreign keys and composite version keys are used in the migration design. See [DATABASE_STATUS.md](DATABASE_STATUS.md) and [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md).

Migration/runtime principals are separate in design. Prior records say database no-login principals/roles were created; actual runtime login and complete reviewed runtime permissions are not confirmed.

## Scoring rules — Product Owner decision

The Product Owner's 2026-12-09 decision supersedes previous thresholds: all assessment pass and practical mastery thresholds are **100%**. Day 1 has 12 equal one-point questions; 12/12 passes and 11/12 or fewer fails. Pass/fail uses the unrounded percentage. Practical mastery requires 100/100, rubric weights total 100, each criterion 0–3 with points = weight × score / 3, all critical criteria at 3, all required evidence complete, zero safety violations, and no self-review mastery.

The separate learner career-readiness badge still uses 95% for the descriptive “ON TRACK” status; this is a progress label, not a pass or mastery threshold. The 80%→95% comparison in lesson content is an illustrative metric example, not a requirement. Source/tests have been updated and passed deterministic checks. A new migration d94f5a2c1000 was authored but is unapplied because SQL Server live state is unverified. The Admin assessment route is still a UI placeholder with no threshold setting. Normalized assessment seed records do not yet exist.

## Evidence security rules

Limits: 10 MiB/file, 20 files/revision, 50 MiB/revision, 1 GiB/learner. Approved types: PNG, JPG, JPEG, WEBP, PDF, TXT, LOG, MD, CSV, JSON, PY, TS, JS, SQL. Reject executables, archives, HTML, SVG and all other types. Validate signatures/content; store evidence outside public frontend directories; SQL stores metadata/references, not binary payload by default. Upload/download/storage service is not present in inspected code. The migration source contains quota enforcement, but live trigger and concurrency behavior are unverified.

## Implementation status

- **Implemented and directly inspected:** separate learner/Admin Next.js trees and manifests; backend modules and Alembic revisions exist; scoring functions/tests exist; config defaults to QAMentorAI_QA and Shared Memory.
- **Reported implemented, not live-verified now:** successful Alembic upgrade to c8277ab4d19e, database creation, database backup verification.
- **Partially implemented:** learner calls legacy FastAPI endpoints; Admin pages are placeholders/UI; new normalized schema coexists with legacy SQLAlchemy models/API.
- **Designed/approved, not implemented:** real auth/roles, Admin operations, controlled author/reviewer publication UI, evidence upload and secure downloads, full new-schema repository/API integration, reviewed assessment bank, external AI integration.
- **Known unsafe path:** `backend/app/main.py` startup calls `Base.metadata.create_all()`, executes raw `ALTER TABLE`, and upserts curriculum. Current config targets QAMentorAI_QA. **Do not start the backend** until startup writes are removed and reviewed.
- **Normalized assessment integration remains pending:** generated learner/legacy assessments now contain 12 questions, but no normalized database assessment content has been seeded and live DB state is unverified.
- **No auth implementation found:** Admin login screen is a UI foundation; backend routes show no authentication dependency at inspected points.
- **Not implemented:** no evidence upload endpoint/storage code found in inspected source.

## Completed phases and next milestone

Steps 2–5 are approved designs. Phase 6.1 Admin frontend foundation is implemented. Phase 6.2 migration tooling/schema exists and migration success was reported. Post-migration verification is pending. Phase 6.3 FastAPI integration is the next development milestone, but this task only prepares documentation; no integration is authorized here.

Recommended sequence: (1) separately restore authorized read-only SQL inspection; (2) verify live DB/revision/objects/backup and quota/concurrency; (3) inspect and prepare safe FastAPI integration under a specific approval. Database verification may remain a parallel workstream, but must not be reported complete.

## Working method

Explain the objective briefly in beginner-friendly terms; inspect before editing; make one bounded milestone at a time; use consolidated Codex instructions; preserve D: paths and backups; run relevant tests; report evidence and limits; do not claim a check passed without executing it. Codex implements only approved scope and does not change either database, upgrade dependencies, or start services without authorization. Do not modify Rolestep.

## Instructions for the new ChatGPT account

Read this file first, then review PROJECT_ROADMAP.md, ARCHITECTURE.md, DATABASE_STATUS.md, DATABASE_SCHEMA.md, DECISION_LOG.md, COMPLETED_PHASES.md, KNOWN_ISSUES.md, and CODEX_EXECUTION_LOG.md. Treat current project files as implementation evidence and this record as product-history context. Continue with Phase 6.3 only after the Product Owner approves actual implementation; do not restart or redesign the project. Keep database verification outstanding. Never start FastAPI while startup schema creation/raw DDL/automatic curriculum seeding remain. The Product Owner's 100% rule is authoritative. Preserve the unapplied migration and live database checks; do not change either database or start FastAPI. Use consolidated Codex prompts, protect QAMentorAI and QAMentorAI_QA, and explain technical steps in beginner-friendly language.

## Version control

- Git repository: `main`, tracking `origin/main` at `https://github.com/Prasadpolisetty3/QA-Mentor`.
- Initial project baseline commit: `f98ef2d5fbbe9100eef4805776042a8718766cbe`.
- The GitHub repository is public. Never commit `.env` files, SQL backups, database files, learner evidence, or generated caches.
- A current GitHub setup and initial push report is stored in `PROJECT-DOCUMENTATION/GITHUB_SETUP_AND_INITIAL_PUSH_REPORT.md`.
