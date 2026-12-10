# QA Mentor AI — Architecture

**Updated:** 2026-12-09 (Europe/London)

## Logical architecture

```mermaid
flowchart LR
  L[Learner Next.js :5191] -->|HTTP localhost| API[FastAPI modular monolith :5192]
  A[Admin Next.js :5195] -->|HTTP localhost| API
  API --> S[Service layer]
  S --> R[Repository / SQLAlchemy]
  R --> DB[(SQL Server QAMentorAI_QA / qa schema)]
  M[Alembic migration command] -->|restricted migration identity| DB
  API -. optional, disabled .-> AI[External AI provider]
  API --> FS[Private evidence storage outside public frontend]
```

## Applications and responsibilities

- **Learner frontend:** Next.js App Router under `frontend/`; lesson/practice/assessment/progress UI. It currently calls legacy API endpoints through a client-side base URL setting/fallback. It must never connect to SQL Server.
- **Admin frontend:** independent Next.js app under `admin/`; login and navigation/placeholder sections. It has no real authentication or backend operations yet. It must use the same API boundary, never SQL directly.
- **FastAPI:** planned shared local API on 127.0.0.1:5192. It is the only SQL Server application access layer. Current `backend/app/main.py` is legacy and performs create_all, raw ALTER, and curriculum writes on startup; not safe to launch.
- **Service/repository boundaries:** intended request/API validation → authorization dependency → service/business rules → repository/SQLAlchemy session → SQL Server. Keep business scoring deterministic and testable without a live database.
- **SQLAlchemy/Alembic:** normalized schema models under `backend/app/schema_models.py`; migration setup under `backend/migrations/`; revisions under `backend/migrations/versions/`. Alembic is the only schema-change path. Seeding must be explicit and separately guarded.
- **Evidence:** database stores metadata and opaque references. Binary files belong in private D: storage outside frontend/static paths. Upload verifies size, extension, content type and file signature; download rechecks owner or assigned reviewer/admin rights. DB and binary backup/restore must be coordinated. File storage service is not present.
- **AI boundary:** external provider disabled. Mock/deterministic development feedback only. Any later retrieval is lesson/task-specific. Do not put secrets in frontend bundles, logs, or ordinary settings tables.

## Security and identity

SQL Server instance LOCAL_SQL_INSTANCE uses local Shared Memory lpc:LOCAL_SQL_INSTANCE with Windows Integrated Authentication. TCP/IP and Named Pipes disabled. Target QAMentorAI_QA only; QAMentorAI must remain untouched. Dedicated qa schema. Migration/deployment identity separate from runtime identity; neither db_owner nor sysadmin for runtime. User roles are many-to-many; no public registration; reviewers are not admins. Server authorization and audit are required before sensitive features are exposed. UK GDPR principles: minimize collection, purpose-limit, secure, retain only as needed.

## Content and scoring flow

Draft content can change; publishing creates immutable, versioned lesson/exercise/assessment rows and immutable children. Attempts/submissions refer to exact versions. The schema contains assessment configuration and version-safe relationships. Published content should be authored in version control with lightweight local reviewer approval, not a full CMS.

**Scoring policy:** Product Owner has set 100% as the universal pass/mastery threshold. Day 1 uses 12 equal one-point questions; only 12/12 passes. Practical mastery requires weighted 100/100 plus all critical criteria at 3, evidence complete, no safety violation, and independent subjective review. Source code/tests now implement this. The normalized DB check change is in pending migration d94f5a2c1000 and is not live-applied.

## Runtime addresses

Learner http://localhost:5191; Admin http://localhost:5195; intended FastAPI http://127.0.0.1:5192. Bind to loopback only; inspect process/port before startup. No backend startup authorized until the legacy mutation path is removed and reviewed.
