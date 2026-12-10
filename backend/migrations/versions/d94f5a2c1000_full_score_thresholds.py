"""Require perfect assessment and practical mastery scores.

Revision ID: d94f5a2c1000
Revises: c8277ab4d19e
Create Date: 2026-12-09
"""

from alembic import op
from sqlalchemy import text

revision = "d94f5a2c1000"
down_revision = "c8277ab4d19e"
branch_labels = None
depends_on = None


def _check_target():
    row = op.get_bind().execute(text("SELECT DB_NAME(), USER_NAME()")).one()
    if row[0] != "QAMentorAI_QA":
        raise RuntimeError("Migration target rejected; expected QAMentorAI_QA.")
    if row[1] != "qa_migrator_principal":
        raise RuntimeError("Restricted migration principal is not active.")


def upgrade():
    _check_target()
    op.drop_constraint(
        op.f("ck_assessment_versions_passing_rule"),
        "assessment_versions",
        schema="qa",
        type_="check",
    )
    op.create_check_constraint(
        op.f("ck_assessment_versions_passing_rule"),
        "assessment_versions",
        "(passing_rule_type=N'percentage' AND pass_percent=100 AND pass_min_correct IS NULL AND pass_min_points IS NULL) "
        "OR (passing_rule_type=N'minimum_correct' AND pass_percent IS NULL AND pass_min_correct=question_count AND pass_min_points IS NULL) "
        "OR (passing_rule_type=N'minimum_points' AND pass_percent IS NULL AND pass_min_correct IS NULL AND pass_min_points=total_points)",
        schema="qa",
    )
    op.drop_constraint(
        op.f("ck_exercise_evaluations_mastery_rules"),
        "exercise_evaluations",
        schema="qa",
        type_="check",
    )
    op.create_check_constraint(
        op.f("ck_exercise_evaluations_mastery_rules"),
        "exercise_evaluations",
        "mastery_awarded=0 OR (evaluation_type=N'mastery' AND weighted_percent=100 "
        "AND all_critical_passed=1 AND evidence_complete=1 AND safety_violation=0)",
        schema="qa",
    )


def downgrade():
    raise RuntimeError("The Product Owner's 100% scoring decision must not be automatically downgraded.")
