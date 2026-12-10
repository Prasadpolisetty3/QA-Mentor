# QA Mentor AI — GitHub Setup and Initial Push Report

**Date:** 2026-12-10 (Europe/London)
**Project root:** `PROJECT_ROOT`

## Repository and account

- Git: `2.55.0.windows.4`.
- Git Credential Manager: `2.9.0`.
- Authenticated GitHub account: `Prasadpolisetty3` (the Product Owner's primary account for this repository).
- Repository: [`Prasadpolisetty3/QA-Mentor`](https://github.com/Prasadpolisetty3/QA-Mentor).
- Visibility: public, as created by the Product Owner.
- Default and pushed branch: `main`.
- The local project had no `.git` directory, history, remotes, or branches. Git was initialized at the project root; no existing remote history was overwritten.

## Initial commit and push

- Files committed: 92.
- Uncompressed staged file size: 460,333 bytes (approximately 449.5 KiB).
- Commit message: `Initial QA Mentor AI project baseline`.
- Initial commit SHA: `f98ef2d5fbbe9100eef4805776042a8718766cbe`.
- Push result: successful; `main` now tracks `origin/main`.
- Verification: local `HEAD`, local `origin/main`, `git ls-remote`, and GitHub's `main` branch API all returned the same commit SHA. The repository root and application directories are visible remotely.
- GitHub reports the commit as unsigned. No signing configuration was changed.

## Included project files

The initial commit includes the Learner frontend, separate Admin frontend, shared FastAPI backend, Alembic migration source, database setup script, curriculum and lesson source, tests, dependency manifests and lockfiles, root product/readme files, and project documentation/audit records.

## Ignore protections and exclusions

Root `.gitignore` now excludes `.env` and `.env.*` while allowing placeholder `.env.example` files; SQL database files and backups; learner evidence/uploads/private storage; virtual environments; `node_modules`; Next.js/build outputs; npm and Python caches; logs; temporary frontend build-check directories; and migration dependency snapshots.

The actual `backend/.env` was excluded. Also excluded were local dependency directories and caches (including the large Admin npm cache), generated `.next` outputs, logs, two temporary frontend build-check trees, `migration-backups`, and generated TypeScript build info. No `.bak`, `.mdf`, `.ldf`, SQLite database, private key, or evidence file was staged.

## Security review

- Secret-pattern scan of candidate files and staged files found no credential literal. The sole staged scan match was the empty `openrouter_api_key` configuration field in `backend/app/config.py`; it is a setting declaration, not a key value.
- Real environment files were not displayed or committed. Example environment files use placeholders for machine-specific connection values.
- Local absolute paths, the Windows account name, and the SQL Server hostname were replaced with generic labels in project Markdown and example environment files.
- `backend/app/config.py`, `backend/app/create_database.py`, `database/setup.sql`, and `start.ps1` retain local-first Windows defaults needed by the existing setup. These contain configuration details, not credential values; review them before using the project on another machine.
- Project documentation was copied before privacy cleanup to `BACKUP_ROOT/QA-Mentor-AI_Docs_PreGitHub_20261210_131816`; all 13 copied files matched their originals by SHA-256.

## Warnings and scope

- The repository is public, so committed source and documentation are publicly readable. Do not add learner data, evidence, local environment files, database backups, or credentials.
- The initial push did not run application tests or builds; this task established version control and published the reviewed project snapshot.
- No application dependencies, backend behavior, frontend behavior, database, schema, permissions, or migrations were modified.
- SQL Server access and live migration state remain separate previously documented issues; this GitHub task did not access either database.