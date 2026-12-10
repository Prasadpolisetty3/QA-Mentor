import unittest
from decimal import Decimal
from app.scoring import assessment_result, evaluate_rubric
from app.curriculum import quiz, seed_for_topic
from app.practice_engine import review as review_practice


class ScoringTests(unittest.TestCase):
    def test_day1_12_of_12_passes_at_100_percent(self):
        result=assessment_result(earned_points=12,total_points=12,rule_type="percentage",pass_percent=100)
        self.assertTrue(result["passed"])
        self.assertEqual(result["raw_percent"],100)

    def test_day1_11_of_12_fails_at_100_percent(self):
        result=assessment_result(earned_points=11,total_points=12,rule_type="percentage",pass_percent=100)
        self.assertFalse(result["passed"])
        self.assertLess(result["raw_percent"],100)

    def test_rounded_display_does_not_change_pass_fail(self):
        result=assessment_result(earned_points=Decimal("99995"),total_points=Decimal("100000"),rule_type="percentage",pass_percent=100)
        self.assertEqual(str(result["display_percent"]),"100.00")
        self.assertLess(result["raw_percent"],100)
        self.assertFalse(result["passed"])

    def test_assessment_rejects_configured_threshold_below_100(self):
        with self.assertRaises(ValueError):
            assessment_result(earned_points=12,total_points=12,rule_type="percentage",pass_percent=95)

    def test_minimum_correct_requires_every_question(self):
        result=assessment_result(earned_points=12,total_points=12,rule_type="minimum_correct",pass_min_correct=12,correct_count=12)
        self.assertTrue(result["passed"])
        self.assertFalse(assessment_result(earned_points=11,total_points=12,rule_type="minimum_correct",pass_min_correct=12,correct_count=11)["passed"])
        with self.assertRaises(ValueError):
            assessment_result(earned_points=12,total_points=12,rule_type="minimum_correct",pass_min_correct=11,correct_count=12)

    def test_minimum_points_requires_all_points(self):
        self.assertTrue(assessment_result(earned_points=12,total_points=12,rule_type="minimum_points",pass_min_points=12)["passed"])
        with self.assertRaises(ValueError):
            assessment_result(earned_points=12,total_points=12,rule_type="minimum_points",pass_min_points=11)

    def test_day1_quiz_contains_twelve_questions(self):
        self.assertEqual(len(quiz(seed_for_topic("day-01"))),12)

    def test_practical_mastery_at_100_with_all_requirements(self):
        rows=[{"id":1,"weight":60,"critical":False},{"id":2,"weight":40,"critical":True,"subjective":True}]
        result=evaluate_rubric(rows,{1:3,2:3},evidence_complete=True,safety_violation=False,reviewer_user_id=20,learner_user_id=10)
        self.assertEqual(result["weighted_percent"],100)
        self.assertTrue(result["mastery_awarded"])

    def test_practical_score_below_100_fails(self):
        rows=[{"id":1,"weight":50},{"id":2,"weight":50}]
        result=evaluate_rubric(rows,{1:3,2:2},evidence_complete=True,safety_violation=False,reviewer_user_id=20,learner_user_id=10)
        self.assertLess(result["weighted_percent"],100)
        self.assertFalse(result["mastery_awarded"])

    def test_practice_review_requires_100(self):
        response="17 18 65 66 valid invalid expected scenario test case"
        passed,_=review_practice("test-design",response)
        self.assertEqual(passed["score"],100)
        self.assertEqual(passed["pass_mark"],100)
        self.assertTrue(passed["passed"])
        failed,_=review_practice("test-design","18 65 valid expected")
        self.assertLess(failed["score"],100)
        self.assertFalse(failed["passed"])

    def test_critical_criterion_must_be_three(self):
        rows=[{"id":1,"weight":80,"critical":True},{"id":2,"weight":20}]
        self.assertFalse(evaluate_rubric(rows,{1:2,2:3},evidence_complete=True,safety_violation=False,reviewer_user_id=20,learner_user_id=10)["mastery_awarded"])

    def test_required_evidence_must_be_complete(self):
        rows=[{"id":1,"weight":100}]
        self.assertFalse(evaluate_rubric(rows,{1:3},evidence_complete=False,safety_violation=False,reviewer_user_id=20,learner_user_id=10)["mastery_awarded"])

    def test_safety_violation_prevents_mastery(self):
        rows=[{"id":1,"weight":100}]
        self.assertFalse(evaluate_rubric(rows,{1:3},evidence_complete=True,safety_violation=True,reviewer_user_id=20,learner_user_id=10)["mastery_awarded"])

    def test_self_review_cannot_award_subjective_mastery(self):
        rows=[{"id":1,"weight":50},{"id":2,"weight":50,"subjective":True}]
        result=evaluate_rubric(rows,{1:3,2:3},evidence_complete=True,safety_violation=False,reviewer_user_id=10,learner_user_id=10)
        self.assertFalse(result["mastery_awarded"])


if __name__=="__main__":
    unittest.main()

