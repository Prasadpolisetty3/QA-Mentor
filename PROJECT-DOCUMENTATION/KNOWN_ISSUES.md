# QA Mentor AI — Known Issues and Safe Next Actions

**Updated:** 2026-12-10 (Europe/London)

| Issue | Evidence/status | Safest next action |
|---|---|---|
| SQL Server service inspection denied | Last check returned Access denied; service state unknown. | Use an authorized elevated session for read-only status inspection; do not change service state. |
| Shared Memory error 5 | Last `lpc:LOCAL_SQL_INSTANCE` attempt failed with Windows error 5/login timeout. | Retry the approved Shared Memory path from authorized session only; do not enable TCP/IP/Named Pipes or alter firewall. |
| Live migration unverified | Previous upgrade reported c8277ab4d19e; current revision unknown. | Read-only inspect Alembic version and expected objects after connectivity returns. |
| Quota and concurrency unverified | Trigger defined in migration source; actual enabled trigger and behavior not confirmed. | Verify trigger, then separately run approved rollback-safe synthetic tests. |
| Backup current verification pending | Earlier VERIFYONLY succeeded; current file/state not rechecked. | Recheck existence/readability and run SQL Server RESTORE VERIFYONLY WITH CHECKSUM after SQL connectivity returns. |
| Startup database mutation removed | Phase 6.3 removed startup DDL and writes; the old ORM still does not match migration tables, and a normalized explicit content seed operation remains pending. | Map runtime access and content import to the approved normalized schema before exposing learner APIs. |
| No auth/RBAC found in inspected runtime | Admin login is UI; backend route sample has DB dependencies but no visible auth. | Implement identity and server-side role checks before exposing privileged endpoints. |
| Runtime SQL principal incomplete | Prior logs indicate no-login principals; actual runtime login and grants unconfirmed. | Review identity/least privilege separately; no permission changes in this handover. |
| Assessment DB state pending | Source now generates 12 questions and uses 100%; no normalized assessment seed exists. Current DB revision/configuration is unverified and d94f5a2c1000 is unapplied. Admin assessment is a placeholder without settings. | After read-only DB verification, inspect assessment rows and review the pending migration before any approved migration run. |
| Practical DB constraint pending | Scoring source/schema metadata use 100%; live database constraint is unverified. | Verify SQL Server and live schema before reviewing or running the follow-up migration. |
| Evidence handling absent | No upload/storage implementation found in inspected source. | Implement only after storage/ownership/backup design and auth are approved. |

Keep both databases protected. Do not expose learner APIs until authentication and the ORM-to-migration schema mapping are complete.

## Phase 6.3 backend safety findings (2026-12-09)

- Startup DDL and curriculum writes removed from the FastAPI entry point. Startup no longer runs create_all, raw ALTER TABLE, automatic migrations, or database curriculum upserts.
- Process health and database readiness are separate. /health and legacy /api/health check process health only; /ready uses a read-only SELECT 1 and returns 503 on database failure. Live readiness remains unverified because SQL Server access is unavailable.
- Unauthenticated learner data routes fail closed. Authentication and role-based authorization are not implemented; learner dashboard, assessment, practice, progress, and record operations return unavailable until the security milestone.
- Runtime ORM/schema mismatch discovered. app/models.py maps legacy qa.topics, qa.progress, qa.assessment_attempts, and qa.practice_attempts; the version-controlled migrations define normalized lesson, assessment, and submission tables instead. The existing curriculum seed therefore cannot be safely moved into a standalone SQL seed operation until its mapping to the normalized schema is designed. Curriculum remains available from version-controlled source; no DB seed was run.
- Live database state, readiness, migration revision, runtime grants, evidence quota behavior, and migration d94f5a2c1000_full_score_thresholds remain unverified. No database connection, migration, or application server was started.
- HTTP integration harness limitation: the installed Starlette/httpx test client hung on an in-process health request. Deterministic handler and session unit tests pass; end-to-end HTTP transport behavior remains to be verified after the compatible test harness is established.

## GitHub visibility and configuration note (2026-12-10)

- Initial source baseline is pushed to the public Prasadpolisetty3/QA-Mentor repository on main. Do not push learner data, environment files, backups, or evidence.
- Existing local-only SQL Server and D-drive launcher defaults remain in source to preserve the working Windows setup; they are configuration details, not credentials. Review portability before running the project on another machine.
