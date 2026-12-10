from decimal import Decimal, ROUND_HALF_UP

ASSESSMENT_PASS_PERCENT = Decimal('100')
PRACTICAL_MASTERY_PERCENT = Decimal('100')


def assessment_result(*, earned_points, total_points, rule_type, pass_percent=None,
                      pass_min_correct=None, pass_min_points=None, correct_count=None):
    earned=Decimal(str(earned_points))
    total=Decimal(str(total_points))
    if total <= 0 or earned < 0 or earned > total:
        raise ValueError("Assessment points are outside the valid range.")
    raw=earned*Decimal(100)/total
    display=raw.quantize(Decimal("0.01"),rounding=ROUND_HALF_UP)
    if rule_type=="percentage":
        if pass_percent is None or Decimal(str(pass_percent)) != ASSESSMENT_PASS_PERCENT:
            raise ValueError("QA Mentor AI assessments require a 100% passing threshold.")
        passed=raw >= ASSESSMENT_PASS_PERCENT
    elif rule_type=="minimum_correct":
        if correct_count is None: raise ValueError("Correct-answer count is required.")
        if pass_min_correct is None or int(pass_min_correct) != int(total):
            raise ValueError("A passing assessment requires every one-point question correct.")
        passed=int(correct_count) >= int(pass_min_correct)
    elif rule_type=="minimum_points":
        if pass_min_points is None or Decimal(str(pass_min_points)) != total:
            raise ValueError("A passing assessment requires all available points.")
        passed=earned >= total
    else:
        raise ValueError("Unsupported passing rule.")
    return {"earned_points":earned,"total_points":total,"raw_percent":raw,
            "display_percent":display,"passed":bool(passed)}


def evaluate_rubric(criteria, scores, *, evidence_complete, safety_violation,
                    reviewer_user_id=None, learner_user_id=None):
    rows=list(criteria)
    total=sum((Decimal(str(x["weight"])) for x in rows),Decimal(0))
    if total != Decimal("100"):
        raise ValueError("Published rubric weights must total exactly 100.")
    score_map={int(k):int(v) for k,v in scores.items()}
    for value in score_map.values():
        if value not in (0,1,2,3): raise ValueError("Criterion scores must be 0 through 3.")
    earned=Decimal(0)
    all_critical=True
    subjective_complete=True
    self_review=reviewer_user_id is not None and reviewer_user_id==learner_user_id
    for row in rows:
        key=int(row["id"])
        weight=Decimal(str(row["weight"]))
        subjective=bool(row.get("subjective"))
        score=score_map.get(key)
        if subjective and (self_review or score is None):
            subjective_complete=False
        if score is None:
            score=0
        earned += weight*Decimal(score)/Decimal(3)
        if row.get("critical") and score != 3:
            all_critical=False
    awarded=(earned>=PRACTICAL_MASTERY_PERCENT and all_critical and bool(evidence_complete)
             and not bool(safety_violation) and subjective_complete)
    return {"weighted_percent":earned,"all_critical_passed":all_critical,
            "evidence_complete":bool(evidence_complete),"safety_violation":bool(safety_violation),
            "subjective_complete":subjective_complete,"mastery_awarded":awarded}

