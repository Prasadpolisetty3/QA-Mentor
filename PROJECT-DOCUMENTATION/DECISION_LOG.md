# QA Mentor AI — Decision Log

**Updated:** 2026-12-09 (Europe/London)

| Topic | Recorded decision |
|---|---|
| Project root | PROJECT_ROOT; do not migrate to ALTERNATE_PROJECT_ROOT. |
| Scope/curriculum | QA Engineering; nine modules, 30 days, six hours daily. |
| Learning model | Knowledge Engine, Practical Engineering Engine, Personal QA Mentor Engine; separate module/lesson pages; lesson-specific context retrieval. |
| Frontends/backend | Separate learner and Admin Next.js apps; shared FastAPI; FastAPI only SQL access. |
| SQL Server | Local-only LOCAL_SQL_INSTANCE via Shared Memory; TCP/IP/Named Pipes remain disabled; QAMentorAI untouched; target QAMentorAI_QA and schema qa. |
| Schema lifecycle | Alembic migrations only; no automatic create_all or raw startup DDL; content seeding explicit. |
| Roles | No public registration; strict learner/admin/reviewer separation; reviewer not full admin; one user may hold multiple roles. |
| Content | Draft mutable, published versions immutable, historical attempts retain exact version. |
| Privacy/security | UK GDPR principles; minimize personal data; no secrets in source/logs/ordinary settings tables; external AI disabled until terms/privacy approval; deterministic/mock responses in development. |
| Evidence | 10 MiB/file; 20 files/revision; 50 MiB/revision; 1 GiB/learner. Allow PNG/JPG/JPEG/WEBP/PDF/TXT/LOG/MD/CSV/JSON/PY/TS/JS/SQL; reject executables, archives, HTML, SVG, other types; validate signatures; private storage outside public frontend. |
| Day 1 assessment | Product Owner decision 2026-12-09: 12 equal one-point questions; 100% required; 12/12 pass; 11/12 or fewer fail; unrounded pass/fail. Supersedes prior thresholds. |
| Practical mastery | Product Owner decision 2026-12-09: weighted 100/100, weights sum100, scores0–3, all critical=3, all required evidence, zero safety violations, no self-review mastery. Supersedes prior thresholds. |
| UI | Light mode, white background, black primary text, grey secondary text, Deep Cosmos Green interactive states; horizontal nav. |
| Dependency | Keep current Next.js 15 line; no unapproved upgrade. |

No decision in this log authorizes applying the pending database migration or starting FastAPI; live DB state remains unverified.
