# QA Mentor AI — Database Status

**Updated:** 2026-12-09 (Europe/London)  
**Status:** Current live state NOT VERIFIED.

## Databases and server

- SQL Server: `LOCAL_SQL_INSTANCE`; handover reports SQL Server 2022 Developer Edition 16.0.1220.3 (not rechecked in this task).
- Existing DB: `QAMentorAI`; must remain untouched.
- New QA target: `QAMentorAI_QA`.
- Intended connection: Shared Memory `lpc:LOCAL_SQL_INSTANCE`, Windows Integrated Authentication.
- TCP/IP and Named Pipes are disabled. Do not enable them as a workaround.
- Current interactive process was reported as non-elevated `LOCAL_SQL_INSTANCE\LOCAL_WINDOWS_USER`.

## Last connectivity evidence

On 2026-12-08, read-only `sqlcmd -S lpc:LOCAL_SQL_INSTANCE -E -l 5` failed with:
`Shared Memory Provider: Could not open a connection to SQL Server [5]`, followed by login timeout. CIM service inspection and `sc.exe query MSSQLSERVER` returned Access denied. Service state is unknown. This documentation task did not retry or change connectivity.

## Migration record (reported, not current verification)

- Baseline: `6fd20ddb05da_initial_qa_schema.py`.
- Security revision: `c8277ab4d19e_security_rules.py` (reported applied, live unverified).
- Follow-up threshold revision: `d94f5a2c1000_full_score_thresholds.py` (authored 2026-12-09; not applied).
- Previous Codex execution reported upgrade success through c8277ab4d19e_security_rules and the initial schema/security objects created. The live Alembic revision is not currently confirmed.
- The trigger correction assigns a per-learner resource to nvarchar(255) before calling transaction-owned sp_getapplock; 10-second timeout and negative-result rejection retained.
- Baseline defines 43 application tables in qa schema. Security revision defines view, immutability and scoring/evidence triggers, and limited runtime grants. Actual live counts/enabled state have not been checked.

## Principal model

Migration and application runtime are intended to use separate principals. Prior logs report qa_migrator_principal and qa_runtime_principal no-login database users/roles. Actual Windows/runtime login and complete least-privilege runtime permissions are unconfirmed. Do not grant db_owner/sysadmin or change permissions during handover.

## Assessment and mastery threshold update

Product Owner requires 100% throughout. Day 1 requires 12/12 one-point items. Practical mastery requires 100/100 plus critical, evidence, safety, and independent-review conditions. New migration d94f5a2c1000 replaces the old compatible database checks with full-score checks. Keep it unapplied until live state and existing assessment configurations are inspected.

## Quota trigger design

Maximum 10 MiB/file, 20 files and 50 MiB/revision, 1 GiB/learner. Trigger design serializes writes by learner with transaction-owned exclusive application locks. Migration source includes checks for per-revision and per-learner totals. **Actual trigger existence/enabled status, quota rejection and concurrent behavior are unverified.**

## Backup

Earlier reported native COPY_ONLY backup:
`BACKUP_ROOT\QA-Mentor-AI_20261207_205114\database\QAMentorAI_COPY_ONLY_20261207_205500_2cb3ce0f.bak`.
An earlier SQL Server RESTORE VERIFYONLY WITH CHECKSUM passed; no restore test. Prior inspection saw 6,148,096 bytes. Current file and verification status not rechecked here.

## Required next read-only verification

From an authorized elevated Windows context, inspect service without changing it; retry only the approved Shared Memory connection. If connected, check DB online status, qa schema, Alembic revision, expected tables/indexes/constraints/view/triggers and trigger enabled state; confirm QAMentorAI online and unchanged; run backup VERIFYONLY WITH CHECKSUM. Then, separately and with authorization, test quota/concurrency using rollback-safe fixtures. Never claim current schema correctness from the prior report alone.
