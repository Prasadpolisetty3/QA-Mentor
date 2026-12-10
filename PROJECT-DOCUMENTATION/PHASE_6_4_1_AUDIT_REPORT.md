# QA Mentor AI — Phase 6.4.1 Database and ORM Alignment Audit

**Audit date/time:** 2026-12-10 00:16 GMT  
**Project root:** PROJECT_ROOT  
**Scope:** Inspection only. No application, database, migration, dependency, environment, or permission changes were made.

## Executive summary

The normalized schema design is internally consistent at the static source level: the documented schema, baseline migration, and SQLAlchemy table metadata define the same 43 application tables and 377 columns. Type and explicit nullability comparisons matched. The code migration head is d94f5a2c1000.

The live database could not be inspected. The approved Shared Memory connection failed with Windows error 5 and login timeout. The service-control and SQL Browser checks returned Access denied. As instructed, database metadata queries and RESTORE VERIFYONLY were not attempted after the connection failure.

Several implementation gaps need to be resolved before schema-backed features are enabled:

- The FastAPI routes use four legacy ORM models that do not match the normalized schema; the normalized assessment_attempts table conflicts by name but has a different structure.
- Importing the normalized table metadata and legacy models into the same SQLAlchemy Base raises InvalidRequestError for qa.assessment_attempts.
- The version-controlled curriculum is still a mixed QA/data-analysis curriculum and does not map lessons into the normalized course/module/skill/version entities.
- The 100% ORM constraints match the pending d94f5a2c1000 revision, but the baseline migration permits lower thresholds. The live revision is unknown.
- database/setup.sql still creates the protected QAMentorAI database if it is absent. It was inspected, not executed.

## 1. Documentation inspected

All nine requested records were read:

- PROJECT-DOCUMENTATION/QA_MENTOR_AI_HANDOVER.md
- PROJECT-DOCUMENTATION/ARCHITECTURE.md
- PROJECT-DOCUMENTATION/DATABASE_STATUS.md
- PROJECT-DOCUMENTATION/DATABASE_SCHEMA.md
- PROJECT-DOCUMENTATION/DECISION_LOG.md
- PROJECT-DOCUMENTATION/COMPLETED_PHASES.md
- PROJECT-DOCUMENTATION/KNOWN_ISSUES.md
- PROJECT-DOCUMENTATION/CODEX_EXECUTION_LOG.md
- PROJECT-DOCUMENTATION/PROJECT_ROADMAP.md

### Documentation consistency findings

| Status | Finding and evidence |
|---|---|
| FAIL | COMPLETED_PHASES.md says startup still runs create_all, raw ALTER TABLE and curriculum upserts. Current backend/app/main.py contains none of these startup mutations. KNOWN_ISSUES.md and the Phase 6.3 section of CODEX_EXECUTION_LOG.md correctly say they were removed. The handover also still labels the old startup mutation path as current. |
| PARTIAL | COMPLETED_PHASES.md lists only baseline 6fd20ddb05da and security c8277ab4d19e; the source now also contains d94f5a2c1000. DATABASE_SCHEMA.md and DATABASE_STATUS.md do record the later revision. |
| PARTIAL | PROJECT_ROADMAP.md calls Phase 6.3 not started, while CODEX_EXECUTION_LOG.md records Phase 6.3 safety/session work. The records need to distinguish completed preparation from incomplete normalized API integration. |
| PASS | DATABASE_SCHEMA.md correctly documents 43 tables, the normalized version relationships, and the pending full-score revision. DATABASE_STATUS.md and KNOWN_ISSUES.md correctly distinguish prior reported database results from live verification. |
| FAIL | The documented QA-only product scope conflicts with backend curriculum rows and content that still include a data-analysis pathway. See Curriculum mapping below. |

There is no PROJECT_ROOT\.git directory, consistent with the existing handover. A Git working-tree comparison was therefore unavailable.

## 2. SQL Server environment audit

| Check | Status | Newly observed evidence |
|---|---|---|
| Default instance registration | PASS | Registry maps MSSQLSERVER to MSSQL16.MSSQLSERVER. |
| Service state/start type | NOT VERIFIED | Get-Service could not inspect the service. sc.exe query MSSQLSERVER returned “[SC] EnumQueryServicesStatus:OpenService FAILED 5: Access is denied.” State and startup type remain unknown. |
| Instance/version/edition | PARTIAL | The configured server is lpc:LOCAL_SQL_INSTANCE. A previous DATABASE_STATUS.md entry reports SQL Server 2022 Developer Edition 16.0.1220.3, but that was not freshly verified. |
| Protocol configuration | PASS | Read-only instance registry values: Shared Memory Enabled=1; TCP Enabled=0; Named Pipes Enabled=0. |
| TCP port settings | PASS | IPAll TCP Port=1433; TCP Dynamic Ports is blank. No TCP listener appeared in the netstat listening snapshot. This does not establish database availability. |
| SQL Server Browser | NOT VERIFIED | sc.exe query SQLBrowser returned Access denied. |
| SQL tools | PASS | sqlcmd is C:\Program Files\Microsoft SQL Server\Client SDK\ODBC\170\Tools\Binn\SQLCMD.EXE, version 16.0.1000.6 NT. ODBC Driver 17 and ODBC Driver 18 are installed. |
| Application connection configuration | PASS | Safe, non-secret settings in backend/app/config.py and the allowed database keys in backend/.env select lpc:LOCAL_SQL_INSTANCE, QAMentorAI_QA, ODBC Driver 18, and Trusted_Connection. Secret-bearing values were not displayed. |
| Windows authentication | PARTIAL | sqlcmd was invoked with -E and the backend is configured for trusted connection. Neither authentication nor the effective SQL principal could be confirmed because the connection failed first. |
| Approved connection | FAIL | Exact sqlcmd failure: “Microsoft ODBC Driver 17 for SQL Server : Shared Memory Provider: Could not open a connection to SQL Server [5].” It was followed by “Login timeout expired” and “A network-related or instance-specific error has occurred while establishing a connection to SQL Server. Server is not found or not accessible.” Exit code was 1. |

No TCP/IP, Named Pipes, firewall, service, or SQL Server settings were changed.

## 3. Live database state and backup

### Database state

**Status: NOT VERIFIED / BLOCKED by connectivity.**

The connection failed, so database inspection stopped here as required. The following were not queried and remain unknown:

- Whether QAMentorAI_QA exists or is ONLINE.
- Compatibility level, collation, recovery model, and qa schema presence.
- Actual tables, views, triggers, constraints, indexes, users, roles, or permissions.
- Applied Alembic revisions.
- Whether QAMentorAI is currently ONLINE.

No database metadata query succeeded. This audit issued no INSERT, UPDATE, DELETE, MERGE, DDL, migration, restore, or seed operation. The original QAMentorAI database was not modified by this audit.

### Backup

| Check | Status | Evidence |
|---|---|---|
| File exists/readable | PASS | BACKUP_ROOT\QA-Mentor-AI_20261207_205114\database\QAMentorAI_COPY_ONLY_20261207_205500_2cb3ce0f.bak opened read-only successfully. |
| Size | PASS | 6,148,096 bytes. |
| Current SHA-256 | PASS | CE32647794F7B7EDDA5AAD72441B5C8F82863573C6E190BCB574EA2AC7DAFDB4. Computed during this audit; it is not evidence of SQL backup validity. |
| RESTORE VERIFYONLY status | PARTIAL | DATABASE_STATUS.md and the handover record an earlier successful RESTORE VERIFYONLY WITH CHECKSUM. That is historical only. Current verification could not be run because SQL connectivity failed. No restore test is claimed. |

## 4. Alembic migration audit

### Code migration inventory

| Revision | Parent | Source status |
|---|---|---|
| 6fd20ddb05da | None | Baseline; defines 43 qa tables. |
| c8277ab4d19e | 6fd20ddb05da | Security, immutability, version and evidence-quota rules. |
| d94f5a2c1000 | c8277ab4d19e | Full-score assessment and practical mastery constraints. |

**Code migration head: d94f5a2c1000.** This is the static source head, not the live database revision. Documentation previously reported c8277ab4d19e as applied; this audit cannot confirm that or whether d94f5a2c1000 has been applied.

### Migration safety and controls

- **PASS — Target guard:** backend/migrations/env.py checks QAMentorAI_QA before and after switching to qa_migrator_principal. Revisions c8277ab4d19e and d94f5a2c1000 also check database and migration principal.
- **PASS — Offline mode disabled:** env.py raises rather than generating/offline-applying migration SQL.
- **PASS — Transaction configuration:** env.py uses transaction_per_migration=True and context.begin_transaction().
- **PARTIAL — Migration locking:** no explicit Alembic process/advisory lock was found. sp_getapplock appears in the evidence quota trigger and is learner-scoped; it is not a migration lock.
- **PARTIAL — Impersonation lifecycle:** env.py uses EXECUTE AS USER for qa_migrator_principal and uses NullPool, so the connection is not reused. No explicit REVERT is present in source.
- **NOT VERIFIED — Applied revisions:** unable to inspect qa.alembic_version.
- **NOT VERIFIED — Live DDL/permissions:** unable to inspect objects or role permissions.

## 5. Schema inventories

### 5.1 Approved documented design — PASS

DATABASE_SCHEMA.md documents 43 application tables in schema qa, grouped as:

- Identity/security/settings: users, roles, permissions, user_roles, role_permissions, user_preferences, auth_sessions, audit_logs, system_events, application_settings, ai_provider_settings, ai_usage_limits.
- Curriculum/competency: courses, modules, lessons, lesson_versions, lesson_topics, lesson_skills, lesson_prerequisites, skills, lesson_progress, topic_progress, learner_skill_evidence, skill_mastery.
- Assessments: assessments, assessment_versions, questions, answer_options, assessment_attempts, assessment_responses, assessment_response_options, learning_attempts.
- Practice/reviews/evidence: exercises, exercise_versions, required_evidence, rubric_criteria, exercise_submissions, submission_revisions, submission_evidence, submission_reviews, review_assignments, review_criterion_scores, exercise_evaluations.

The approved design has one canonical users table and one canonical skills table. Published versions and composite child relationships are documented.

### 5.2 SQLAlchemy normalized table metadata — PARTIAL

backend/app/schema_models.py declares the same 43 qa table names and same 377 columns as the baseline migration. A static comparison of migration and metadata found:

- Table names: 43/43 match.
- Column names: 377/377 match.
- SQL Server compiled types: no differences across 377 columns.
- Explicit nullability: no differences across 377 columns.
- Foreign-key constraints: 73 in both.
- Unique constraints: 63 in both.
- Check constraints: 54 in both.
- Indexes: 13 in both.

The metadata is built from SQLAlchemy Table objects, not mapped ORM classes: mapper count is zero and there are no ORM relationship or cascade definitions. Foreign-key declarations provide structural relationships, but no SQLAlchemy relationship() behavior is defined. No ON DELETE action is set in the normalized metadata.

### 5.3 Actual live database schema — NOT VERIFIED

No live table, view, index, constraint, trigger, schema, or Alembic version inventory could be collected after the failed connection. Do not treat the migration/model inventory as evidence that those objects exist in QAMentorAI_QA.

## 6. ORM-to-migration and legacy model findings

### Normalized schema source

Static table/column/type/nullability and constraint counts align between schema_models.py and the baseline migration. Version-specific composite FKs are present in the metadata, including rubric/review version links, assessment question/option/response version links, and source-specific skill evidence. The exactly-one-source check for learner_skill_evidence is also present.

### Legacy runtime ORM

backend/app/models.py maps four classes through the same Base:

| Class | Legacy table name | Normalized table status |
|---|---|---|
| Topic | qa.topics | Absent from the approved 43-table design. |
| Progress | qa.progress | Absent; normalized equivalents include qa.lesson_progress and qa.topic_progress. |
| Attempt | qa.assessment_attempts | Name exists, but the legacy columns do not match the normalized assessment_attempts definition. |
| PracticeAttempt | qa.practice_attempts | Absent; normalized submission/evaluation tables are different. |

backend/app/main.py uses these models in dashboard, progress, assessment, practice and record-deletion routes. The normalized database readiness helper checks only qa plus five tables and a nonempty Alembic version row; it does not confirm the expected head or all 43 objects. No call to this helper was found in main.py.

**FAIL — Co-loading collision:** A read-only Python import of app.schema_models followed by app.models raises SQLAlchemy InvalidRequestError: Table 'qa.assessment_attempts' is already defined for this MetaData instance. Current main.py imports the legacy models while migrations/env.py imports schema_models separately, so the collision is not evidence that either process was started during this audit. It is a hard blocker for a future integration process that imports both metadata sets.

**FAIL — Runtime route/schema alignment:** the API data routes still query legacy tables. Even if the normalized database exists, those routes cannot be assumed to operate against its schema. Authentication dependencies currently fail closed; FastAPI was not started.

### Legacy reference inventory

Search of backend Python source found:

- backend/app/models.py defines qa.topics, qa.progress, qa.assessment_attempts, and qa.practice_attempts.
- backend/app/main.py references Topic, Progress, Attempt and PracticeAttempt in dashboard, progress, assessment, practice and deletion handlers.
- No normalized-to-legacy compatibility views or mappings for qa.topics or qa.progress were found.

## 7. Curriculum mapping audit

| Check | Status | Evidence |
|---|---|---|
| Version-controlled source exists | PASS | backend/app/curriculum.py and backend/app/lesson_content.py define the 30 day records and lesson material. |
| 30 day record count | PASS | rows() returns IDs day-01 through day-30; Day 1 is “Testing foundations and SDLC.” |
| QA-only scope | FAIL | Current domains count: 10 qa, 15 shared, 5 data. Titles include “Excel for analysis,” “Business questions and KPIs,” and “Sales and customer analysis project.” lesson_content.py also contains analytics-oriented material. This conflicts with the approved QA Engineering-only product scope. |
| Nine module mapping | FAIL | Curriculum rows contain day/title/domain/objectives/lesson/practice/quiz/prerequisite fields, but no course, module, normalized lesson, skill, exercise-version, or assessment-version IDs. No module mapping was found. |
| Skill/prerequisite mapping | PARTIAL | Day-to-day prerequisite_id strings exist in legacy rows; no explicit mapping to normalized skills or qa.lesson_prerequisites seed records was found. |
| Day 1 assessment | PARTIAL | quiz() generates 12 questions for Day 1 and the legacy API uses pass_mark 100. There is no normalized assessment-version content seed in the inspected source. |
| ISTQB CTFL v4.0.1 traceability | NOT VERIFIED | No ISTQB or CTFL reference was found in the inspected backend source or requested project documentation. This does not determine whether individual lesson statements align substantively. |
| Practical exercise mapping | FAIL | practice_engine.py has ad hoc exercise IDs test-design, python, playwright, api, sql, and analysis; no reviewed mapping to normalized exercises/exercise_versions was found. The analysis activity conflicts with QA-only scope. |
| Explicit normalized content seed | FAIL | No separate reviewed seed command or idempotent versioned seed data for the 43-table normalized curriculum was found. rows() serves the legacy API content; create_database.py provisions a database and principals, not curriculum. |

The legacy GET /api/curriculum serializes all 30 lessons at once. No normalized module-summary/lesson-specific content retrieval mapping was found in backend code.

## 8. Database permission audit

| Area | Status | Static evidence |
|---|---|---|
| Migration principal design | PARTIAL | backend/app/create_database.py creates qa_migrator_principal WITHOUT LOGIN, qa_migrator_role, grants CREATE SCHEMA/TABLE/VIEW/PROCEDURE/FUNCTION/TYPE and ALTER on schema qa, and assigns qa schema ownership to the principal. Live grants are unverified. |
| Runtime principal design | FAIL | The helper creates qa_runtime_principal WITHOUT LOGIN and qa_runtime_role. c8277ab4d19e grants only SELECT on the published view, lesson_topics, lesson_skills and alembic_version. No runtime DML permissions for progress/attempt/submission writes were found. |
| Runtime identity use | FAIL | FastAPI connection settings use Windows Trusted_Connection. No runtime EXECUTE AS or user binding to qa_runtime_principal was found. The runtime grants therefore are not shown being applied to the application connection. |
| Migration impersonation permission | PARTIAL | Alembic env.py executes as qa_migrator_principal. The provisioning source inspected does not show an explicit IMPERSONATE grant to the connecting Windows login. External provisioning could exist but cannot be checked. |
| db_owner/sysadmin separation | NOT VERIFIED | No live role membership queries were possible. Source does not prove actual memberships or that the Windows login lacks elevated rights. |

## 9. Startup mutation removal and content seeding

**Startup mutation check: PASS in current source; FAIL in stale documentation.**

Current backend/app/main.py does not call Base.metadata.create_all(), raw ALTER TABLE, Alembic upgrade, or curriculum upsert during startup. This agrees with KNOWN_ISSUES.md and the Phase 6.3 execution-log entry, but conflicts with COMPLETED_PHASES.md and an older handover warning. Runtime POST/DELETE endpoints still contain legacy data writes; they are separate from startup behavior and were not executed.

No explicit normalized curriculum seed mechanism exists in the inspected source. Do not move the legacy curriculum into normalized tables until the QA-only curriculum and stable course/module/lesson/skill/exercise/assessment IDs are approved and mapped. A future seed should be explicit, version controlled, idempotent, and independent of FastAPI startup.

## 10. Recommended corrective actions

1. Restore authorized read-only SQL Server access. Recheck the service using an elevated authorized context; do not change service or protocol settings.
2. Once connected, verify QAMentorAI_QA existence/ONLINE state, the qa schema, exact Alembic version, objects, constraints, triggers, grants and effective principals. Confirm QAMentorAI status without modifying it.
3. Run RESTORE VERIFYONLY WITH CHECKSUM against the existing backup only after connectivity returns. Do not restore it.
4. Reconcile legacy runtime models/routes with normalized tables. Replace or isolate the two metadata definitions before any process imports both. Define mapped classes, relationships and explicit delete behavior.
5. Reconcile the curriculum to the approved QA-only nine-module/30-day programme. Preserve reviewed Day 1 content, record ISTQB CTFL v4.0.1 traceability, and define stable normalized IDs before seeding.
6. Review pending d94f5a2c1000 against live revision and existing assessment configuration. Keep it unapplied until the Product Owner approves implementation.
7. Define and test the runtime principal’s least-privilege read/write grants, actual Windows login mapping, and migration impersonation permissions. Confirm neither principal is db_owner/sysadmin.
8. Add explicit normalized content seeding only after the content map and schema alignment are approved. Keep it out of application startup.
9. Update contradictory handover/status/phase documents so reported work, inspected source state and live database state are clearly distinguished.

## 11. Proposed Phase 6.4.2 implementation order

1. Obtain explicit approval and an authorized SQL inspection window; repeat live metadata and permission audit first.
2. Agree the exact QA-only curriculum-to-normalized-entity mapping, including nine modules, 30 lessons, skills, prerequisites, Day 1 assessment and practical exercises.
3. Implement the normalized ORM/repository mapping and remove the legacy table collision. Preserve migration history and avoid touching QAMentorAI.
4. Review/approve migration work against the observed live revision and data; take/verify an appropriate backup before any approved schema change.
5. Provision separate migration and runtime identities with least privilege and test effective permissions.
6. Create an explicit reviewed seed command and load only approved version-controlled curriculum content.
7. Validate API reads/writes, version integrity, 12/12 assessment pass rule, 100% practical mastery gates, evidence quotas and negative authorization cases.
8. Update project documentation with verified code, migration and live database states separately.

## 12. Blockers and verification limits

- Shared Memory SQL connectivity fails with Windows error 5 and login timeout.
- Service and SQL Browser status access returns Access denied.
- Live database revision, existence/status, schema, objects, role membership and current backup verification are unknown.
- The approved QA-only content mapping and ISTQB traceability are absent from current backend content metadata.
- The normalized schema metadata is not yet a usable ORM mapping for the runtime routes.

## 13. Final safety confirmation

- No backend/frontend/source/SQL/configuration file was changed.
- No dependency was installed or upgraded.
- No database was created, changed or deleted.
- No migration was executed.
- No database permission was changed.
- No curriculum content was modified.
- The original QAMentorAI database was not modified by this audit.
- The backup file was read only; no restore or new backup was performed.
- No FastAPI process was started.
- The only file created by this audit is this authorized report: PROJECT-DOCUMENTATION/PHASE_6_4_1_AUDIT_REPORT.md.

