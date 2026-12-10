# QA Mentor AI — Database Schema Reference

**Updated:** 2026-12-09 (Europe/London)  
For current connectivity and backup evidence, see [DATABASE_STATUS.md](DATABASE_STATUS.md).

Migration source is backend/migrations/versions/: baseline 6fd20ddb05da, security revision c8277ab4d19e, and follow-up d94f5a2c1000. Upgrade through c8277ab4d19e was reported earlier but is not live-verified. d94f5a2c1000 is not applied.

Baseline defines 43 qa application tables plus Alembic metadata:

- Identity/security/settings: users, roles, permissions, user_roles, role_permissions, user_preferences, auth_sessions, audit_logs, system_events, application_settings, ai_provider_settings, ai_usage_limits.
- Curriculum/competency: courses, modules, lessons, lesson_versions, lesson_topics, lesson_skills, lesson_prerequisites, skills, lesson_progress, topic_progress, learner_skill_evidence, skill_mastery.
- Assessments: assessments, assessment_versions, questions, answer_options, assessment_attempts, assessment_responses, assessment_response_options, learning_attempts.
- Practice/reviews/evidence: exercises, exercise_versions, required_evidence, rubric_criteria, exercise_submissions, submission_revisions, submission_evidence, submission_reviews, review_assignments, review_criterion_scores, exercise_evaluations.

The normalized design has one users table with multiple roles and one canonical skills table. Version-specific composite FKs keep rubric scores tied to the correct exercise version and responses/options tied to the correct assessment version. learner_skill_evidence uses exactly one source-specific FK among lesson progress, topic progress, assessment attempts, and exercise evaluations; source and learner identity must match.

Assessment versions store question count, scoring mode, total points, and a percentage/minimum-correct/minimum-points rule. Product Owner requires every rule to require full marks: percentage=100, minimum_correct=question_count, or minimum_points=total_points. Day 1 is 12 equal one-point questions, so only 12/12 passes. Source metadata is updated; migration d94f5a2c1000 remains unapplied pending live inspection.

Exercises have immutable published versions and rubric criteria. Product Owner requires weighted 100/100, all critical criteria at 3, required evidence complete, no safety violation, and independent subjective review. Scoring source/schema metadata are updated; SQL constraint migration is unapplied.

Evidence metadata has per-file size checks and migration trigger design for per-revision and per-learner quota with per-learner applock. Live execution is unverified. Exact approved file allowlist and validation policy are in the handover. Evidence upload/storage/download is not implemented.

Security revision also defines published curriculum view, immutable-parent/child triggers, subjective reviewer protection, mastery constraints, and limited role grants. Verify actual live objects before relying on them.
