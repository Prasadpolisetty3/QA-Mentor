"""Database-side publication, scoring, and runtime security guards."""

from alembic import op
from sqlalchemy import text

revision = "c8277ab4d19e"
down_revision = "6fd20ddb05da"
branch_labels = None
depends_on = None


def _check_target():
    conn = op.get_bind()
    row = conn.execute(text("SELECT DB_NAME(), USER_NAME()")).one()
    if row[0] != "QAMentorAI_QA":
        raise RuntimeError("Migration target rejected; expected QAMentorAI_QA.")
    if row[1] != "qa_migrator_principal":
        raise RuntimeError("Restricted migration principal is not active.")


def _ddl(statement):
    _check_target()
    op.execute(statement)


def upgrade():
    _ddl("""
CREATE VIEW qa.v_published_curriculum AS
SELECT c.id AS course_id, c.code AS course_code, c.title AS course_title,
       m.id AS module_id, m.module_number, m.title AS module_title, m.sort_order AS module_order,
       l.id AS lesson_id, l.lesson_code, l.day_number, l.sort_order AS lesson_order,
       lv.id AS lesson_version_id, lv.version_number, lv.title AS lesson_title,
       lv.objectives_json, lv.content_markdown, lv.sections_json, lv.published_at
FROM qa.courses AS c
JOIN qa.modules AS m ON m.course_id=c.id
JOIN qa.lessons AS l ON l.module_id=m.id
JOIN qa.lesson_versions AS lv ON lv.lesson_id=l.id
WHERE c.status=N'published' AND lv.state=N'published';
""")

    _ddl("""
CREATE OR ALTER TRIGGER qa.trg_lesson_versions_immutable
ON qa.lesson_versions AFTER INSERT, UPDATE, DELETE AS
BEGIN
 SET NOCOUNT ON;
 IF EXISTS (SELECT 1 FROM deleted WHERE state=N'published')
     THROW 51001, 'Published lesson versions are immutable.', 1;
 IF EXISTS (SELECT 1 FROM inserted i WHERE i.state=N'published'
            AND NOT EXISTS (SELECT 1 FROM deleted d WHERE d.id=i.id))
     THROW 51002, 'Create a draft and publish by state transition.', 1;
END;
""")

    _ddl("""
CREATE OR ALTER TRIGGER qa.trg_exercise_versions_immutable
ON qa.exercise_versions AFTER INSERT, UPDATE, DELETE AS
BEGIN
 SET NOCOUNT ON;
 IF EXISTS (SELECT 1 FROM deleted WHERE state=N'published')
     THROW 51003, 'Published exercise versions are immutable.', 1;
 IF EXISTS (SELECT 1 FROM inserted i WHERE i.state=N'published'
            AND NOT EXISTS (SELECT 1 FROM deleted d WHERE d.id=i.id))
     THROW 51004, 'Create a draft and publish by state transition.', 1;
 IF EXISTS (
     SELECT 1 FROM inserted v
     WHERE v.state=N'published' AND
       (SELECT COALESCE(SUM(weight_percent),0) FROM qa.rubric_criteria r
        WHERE r.exercise_version_id=v.id)<>100
 )
     THROW 51005, 'Published exercise rubric weights must total 100.', 1;
END;
""")

    _ddl("""
CREATE OR ALTER TRIGGER qa.trg_assessment_versions_immutable
ON qa.assessment_versions AFTER INSERT, UPDATE, DELETE AS
BEGIN
 SET NOCOUNT ON;
 IF EXISTS (SELECT 1 FROM deleted WHERE state=N'published')
     THROW 51006, 'Published assessment versions are immutable.', 1;
 IF EXISTS (SELECT 1 FROM inserted i WHERE i.state=N'published'
            AND NOT EXISTS (SELECT 1 FROM deleted d WHERE d.id=i.id))
     THROW 51007, 'Create a draft and publish by state transition.', 1;
 IF EXISTS (
     SELECT 1 FROM inserted v
     WHERE v.state=N'published' AND
       ((SELECT COUNT_BIG(*) FROM qa.questions q WHERE q.assessment_version_id=v.id)<>v.question_count
        OR (SELECT COALESCE(SUM(q.points),0) FROM qa.questions q WHERE q.assessment_version_id=v.id)<>v.total_points
        OR (v.scoring_mode=N'equal' AND
            (SELECT MIN(q.points) FROM qa.questions q WHERE q.assessment_version_id=v.id)<>
            (SELECT MAX(q.points) FROM qa.questions q WHERE q.assessment_version_id=v.id)))
 )
     THROW 51008, 'Assessment question count, marks, or equal weighting is invalid.', 1;
END;
""")

    for trigger_name, table_name, version_column, parent_table in [
        ("trg_lesson_topics_published_guard","lesson_topics","lesson_version_id","lesson_versions"),
        ("trg_lesson_skills_published_guard","lesson_skills","lesson_version_id","lesson_versions"),
        ("trg_lesson_prerequisites_published_guard","lesson_prerequisites","lesson_version_id","lesson_versions"),
        ("trg_rubric_criteria_published_guard","rubric_criteria","exercise_version_id","exercise_versions"),
        ("trg_required_evidence_published_guard","required_evidence","exercise_version_id","exercise_versions"),
        ("trg_questions_published_guard","questions","assessment_version_id","assessment_versions"),
        ("trg_answer_options_published_guard","answer_options","assessment_version_id","assessment_versions"),
    ]:
        _ddl(f"""
CREATE OR ALTER TRIGGER qa.{trigger_name}
ON qa.{table_name} AFTER INSERT, UPDATE, DELETE AS
BEGIN
 SET NOCOUNT ON;
 IF EXISTS (
   SELECT 1 FROM (
     SELECT {version_column} AS version_id FROM inserted
     UNION
     SELECT {version_column} AS version_id FROM deleted
   ) changed
   JOIN qa.{parent_table} v ON v.id=changed.version_id
   WHERE v.state=N'published'
 )
   THROW 51010, 'Children of published content versions are immutable.', 1;
END;
""")

    _ddl("""
CREATE OR ALTER TRIGGER qa.trg_review_subjective_independent
ON qa.review_criterion_scores AFTER INSERT, UPDATE AS
BEGIN
 SET NOCOUNT ON;
 IF EXISTS (
   SELECT 1 FROM inserted s
   JOIN qa.rubric_criteria c ON c.id=s.rubric_criterion_id
   JOIN qa.submission_reviews r ON r.id=s.submission_review_id
   JOIN qa.submission_revisions rev ON rev.id=r.revision_id
   WHERE c.is_subjective=1 AND r.reviewer_user_id=rev.learner_user_id
 )
   THROW 51011, 'Learners cannot self-score subjective rubric criteria.', 1;
END;
""")

    _ddl("""
CREATE OR ALTER TRIGGER qa.trg_exercise_mastery_rules
ON qa.exercise_evaluations AFTER INSERT, UPDATE AS
BEGIN
 SET NOCOUNT ON;
 IF EXISTS (
   SELECT 1 FROM inserted e
   WHERE e.mastery_awarded=1 AND EXISTS (
     SELECT 1 FROM qa.rubric_criteria c
     LEFT JOIN qa.review_criterion_scores s
       ON s.rubric_criterion_id=c.id AND s.submission_review_id=e.review_id
     LEFT JOIN qa.submission_reviews r ON r.id=s.submission_review_id
     WHERE c.exercise_version_id=e.exercise_version_id AND c.is_subjective=1
       AND (s.id IS NULL OR r.reviewer_user_id=e.learner_user_id)
   )
 )
   THROW 51012, 'Subjective criteria require an independent reviewer before mastery.', 1;
END;
""")

    _ddl("""
CREATE OR ALTER TRIGGER qa.trg_submission_evidence_quotas
ON qa.submission_evidence AFTER INSERT, UPDATE AS
BEGIN
 SET NOCOUNT ON;
 DECLARE @learner BIGINT, @lock_result INT;
 DECLARE @LockResource nvarchar(255);
 DECLARE evidence_learners CURSOR LOCAL FAST_FORWARD FOR
   SELECT DISTINCT learner_user_id FROM inserted;
 OPEN evidence_learners;
 FETCH NEXT FROM evidence_learners INTO @learner;
 WHILE @@FETCH_STATUS=0
 BEGIN
   SET @LockResource=N'qa-evidence-quota-' + CONVERT(nvarchar(30),@learner);
   EXEC @lock_result=sys.sp_getapplock
     @Resource=@LockResource,
     @LockMode=N'Exclusive', @LockOwner=N'Transaction', @LockTimeout=10000;
   IF @lock_result<0
   BEGIN
     CLOSE evidence_learners; DEALLOCATE evidence_learners;
     THROW 51013, 'Could not acquire evidence quota lock.', 1;
   END;
   FETCH NEXT FROM evidence_learners INTO @learner;
 END;
 CLOSE evidence_learners; DEALLOCATE evidence_learners;

 IF EXISTS (
   SELECT e.revision_id FROM qa.submission_evidence e
   JOIN (SELECT DISTINCT revision_id FROM inserted) i ON i.revision_id=e.revision_id
   GROUP BY e.revision_id
   HAVING COUNT_BIG(*)>20 OR SUM(e.size_bytes)>52428800
 )
   THROW 51014, 'Revision evidence limit exceeded.', 1;
 IF EXISTS (
   SELECT e.learner_user_id FROM qa.submission_evidence e
   JOIN (SELECT DISTINCT learner_user_id FROM inserted) i ON i.learner_user_id=e.learner_user_id
   GROUP BY e.learner_user_id
   HAVING SUM(e.size_bytes)>1073741824
 )
   THROW 51015, 'Learner evidence storage quota exceeded.', 1;
END;
""")

    for statement in (
        "GRANT SELECT ON OBJECT::qa.v_published_curriculum TO qa_runtime_role",
        "GRANT SELECT ON OBJECT::qa.lesson_topics TO qa_runtime_role",
        "GRANT SELECT ON OBJECT::qa.lesson_skills TO qa_runtime_role",
        "GRANT SELECT ON OBJECT::qa.alembic_version TO qa_runtime_role",
    ):
        _ddl(statement)


def downgrade():
    raise RuntimeError("Security and immutability revision is not automatically reversible.")
