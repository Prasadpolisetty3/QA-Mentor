import json
from decimal import Decimal
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy import func, select, text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session
from .config import settings
from .database import get_db
from . import models
from .curriculum import quiz, rows, seed_for_topic
from .practice_engine import EXERCISE_IDS, review as review_practice

app = FastAPI(title="QA Mentor AI", version="0.1.0", description="Local-first QA Engineering learning platform")
app.add_middleware(CORSMiddleware, allow_origins=[settings.frontend_origin, settings.admin_origin], allow_credentials=False, allow_methods=["GET", "POST", "DELETE"], allow_headers=["Content-Type"])
def authentication_pending():
    """Fail closed until authentication and role checks are implemented."""
    raise HTTPException(
        status_code=503,
        detail="Authentication and authorization are not configured for this API.",
    )


@app.get("/health")
@app.get("/api/health")
def health():
    """Process health only; this endpoint never checks SQL Server."""
    return {"status": "ok", "database": "not_checked"}


@app.get("/ready")
def ready(db: Session = Depends(get_db)):
    """Use a read-only probe; never report ready when SQL Server is unavailable."""
    try:
        db.execute(text("SELECT 1"))
        db.rollback()
    except SQLAlchemyError:
        try:
            db.rollback()
        except SQLAlchemyError:
            pass
        raise HTTPException(
            status_code=503,
            detail="Database is unavailable; application readiness check failed.",
        ) from None
    return {"status": "ready", "database": "reachable"}


@app.get("/api/curriculum")
def curriculum():
    """Serve version-controlled lesson content without requiring SQL Server."""
    return [
        {
            "id": r["id"],
            "day": r["day"],
            "title": r["title"],
            "domain": r["domain"],
            "description": r["description"],
            "objectives": r["objectives"],
            "vocabulary": r["vocabulary"].split("|"),
            "lesson": r["lesson"],
            "lesson_sections": json.loads(r["lesson_sections"]),
            "practice": r["practice"],
            "questions": 12,
            "prerequisite_id": r["prerequisite_id"],
        }
        for r in rows()
    ]


@app.get("/api/dashboard", dependencies=[Depends(authentication_pending)])
def dashboard(db: Session = Depends(get_db)):
    topics = db.scalars(select(models.Topic).order_by(models.Topic.day)).all()
    progress = {p.topic_id:p.status for p in db.scalars(select(models.Progress).where(models.Progress.learner_id=="local-learner")).all()}
    attempts = db.scalars(select(models.Attempt).where(models.Attempt.learner_id=="local-learner").order_by(models.Attempt.created_at.desc()).limit(8)).all()
    complete = sum(progress.get(t.id)=="completed" for t in topics)
    qa = [t for t in topics if t.domain in ("qa","shared")]
    data = [t for t in topics if t.domain in ("data","shared")]
    readiness=lambda group: round(100*sum(progress.get(t.id)=="completed" for t in group)/max(len(group),1))
    return {"programme_day": min(30, 1+complete), "daily_target_hours":6,"completed_topics":complete,"total_topics":len(topics),"overall_progress":round(100*complete/max(len(topics),1)),"qa_readiness":readiness(qa),"data_readiness":readiness(data),"shared_completed":sum(progress.get(t.id)=="completed" and t.domain=="shared" for t in topics),"next_topic":next(({"id":t.id,"day":t.day,"title":t.title,"domain":t.domain} for t in topics if progress.get(t.id)!="completed"),None),"recent_attempts":[{"topic_id":a.topic_id,"score":a.score,"passed":a.passed,"created_at":a.created_at.isoformat()} for a in attempts],"database":"connected"}


class ProgressInput(BaseModel):
    status: str = Field(pattern="^(in_progress|assessment_pending|revision_required)$")


@app.post("/api/topics/{topic_id}/progress", dependencies=[Depends(authentication_pending)])
def update_progress(topic_id: str, body: ProgressInput, db: Session = Depends(get_db)):
    topic=db.get(models.Topic,topic_id)
    if not topic: raise HTTPException(404,"Topic not found")
    if topic.prerequisite_id:
        prereq=db.scalar(select(models.Progress).where(models.Progress.topic_id==topic.prerequisite_id,models.Progress.learner_id=="local-learner"))
        if not prereq or prereq.status!="completed": raise HTTPException(409,"Pass the prerequisite assessment first.")
    progress=db.scalar(select(models.Progress).where(models.Progress.topic_id==topic_id,models.Progress.learner_id=="local-learner"))
    if not progress:
        progress=models.Progress(learner_id="local-learner",topic_id=topic_id)
        db.add(progress)
    progress.status=body.status
    db.commit()
    return {"topic_id":topic_id,"status":progress.status}


class AssessmentInput(BaseModel):
    answers: list[int] = Field(min_length=1, max_length=60)
    variant: int = Field(ge=0)


@app.post("/api/topics/{topic_id}/assessment", dependencies=[Depends(authentication_pending)])
def submit_assessment(topic_id: str, body: AssessmentInput, db: Session = Depends(get_db)):
    topic=db.get(models.Topic,topic_id)
    if not topic: raise HTTPException(404,"Topic not found")
    if topic.prerequisite_id:
        prereq=db.scalar(select(models.Progress).where(models.Progress.topic_id==topic.prerequisite_id,models.Progress.learner_id=="local-learner"))
        if not prereq or prereq.status!="completed": raise HTTPException(409,"Pass the prerequisite assessment first.")
    variant=db.scalar(select(func.count(models.Attempt.id)).where(models.Attempt.learner_id=="local-learner",models.Attempt.topic_id==topic_id)) or 0
    if body.variant!=variant: raise HTTPException(409,"Your assessment changed after a newer attempt. Reload it and try again.")
    questions=quiz(seed_for_topic(topic_id),body.variant)
    if len(body.answers)!=len(questions): raise HTTPException(422,"Answer every question before submitting.")
    correct=[i for i,(q,a) in enumerate(zip(questions,body.answers)) if a==q["answer"]]
    raw_percent=Decimal(len(correct))*Decimal(100)/Decimal(len(questions))
    score=round(raw_percent)
    passed=raw_percent>=Decimal('100')
    feedback=[{"question":q["question"],"skill":q.get("skill"),"correct":i in correct,"explanation":q["explanation"]} for i,q in enumerate(questions)]
    attempt=models.Attempt(learner_id="local-learner",topic_id=topic_id,score=score,passed=passed,answers_json=json.dumps(body.answers),feedback_json=json.dumps(feedback))
    db.add(attempt)
    progress=db.scalar(select(models.Progress).where(models.Progress.topic_id==topic_id,models.Progress.learner_id=="local-learner"))
    if not progress:
        progress=models.Progress(learner_id="local-learner",topic_id=topic_id)
        db.add(progress)
    progress.status="completed" if passed else "revision_required"
    db.commit()
    return {"score":score,"pass_mark":100,"passed":passed,"feedback":feedback,"attempt_id":attempt.id,"progress_status":progress.status}


@app.get("/api/topics/{topic_id}/assessment", dependencies=[Depends(authentication_pending)])
def get_assessment(topic_id: str, db: Session = Depends(get_db)):
    topic=db.get(models.Topic,topic_id)
    if not topic: raise HTTPException(404,"Topic not found")
    if topic.prerequisite_id:
        prereq=db.scalar(select(models.Progress).where(models.Progress.topic_id==topic.prerequisite_id,models.Progress.learner_id=="local-learner"))
        if not prereq or prereq.status!="completed": raise HTTPException(409,"Pass the prerequisite lesson before opening this assessment.")
    variant=db.scalar(select(func.count(models.Attempt.id)).where(models.Attempt.learner_id=="local-learner",models.Attempt.topic_id==topic_id)) or 0
    questions=quiz(seed_for_topic(topic_id),variant)
    return {"topic_id":topic_id,"variant":variant,"pass_mark":100,"questions":[{"question":q["question"],"options":q["options"]} for q in questions]}


PRACTICE_GUIDANCE={
    "test-design":{"title":"Boundary-focused test design","next":"Add a decision table for combinations of account state and payment outcome."},
    "python":{"title":"Python test-result utility","next":"Add type hints and a pytest parametrization for empty, all-pass and mixed results."},
    "playwright":{"title":"Playwright checkout smoke test","next":"Add an isolated context and a negative case for a declined payment."},
    "api":{"title":"Order API risk review","next":"Add an idempotency and permission case, then explain the expected status and response body."},
    "sql":{"title":"Sales query sandbox","next":"Add a date filter or product breakdown and explain the query grain."},
    "analysis":{"title":"Sales data-quality analysis","next":"Add a segment comparison and quantify how missing or duplicate records affect the KPI."},
}


@app.get("/api/practice/{exercise_id}/coach", dependencies=[Depends(authentication_pending)])
def practice_coach(exercise_id: str, db: Session = Depends(get_db)):
    if exercise_id not in EXERCISE_IDS: raise HTTPException(404,"Practice activity not found")
    attempts=db.scalars(select(models.PracticeAttempt).where(models.PracticeAttempt.learner_id=="local-learner",models.PracticeAttempt.activity_id==exercise_id).order_by(models.PracticeAttempt.created_at.desc()).limit(3)).all()
    base=PRACTICE_GUIDANCE[exercise_id]
    if not attempts:
        return {"stage":"guided","message":"Start with the checklist in the prompt. Your draft is yours to revise before submitting.","focus":[],"next_challenge":base["next"]}
    latest=attempts[0]
    misses=[item["criterion"] for item in json.loads(latest.feedback_json) if not item["passed"]]
    if latest.score>=100:
        return {"stage":"stretch","message":"You met every review criterion. Try the next SDET-level extension.","focus":[],"next_challenge":base["next"],"last_score":latest.score}
    return {"stage":"targeted revision","message":"This activity is adjusted to the criteria missed in your last submission.","focus":misses,"next_challenge":base["next"],"last_score":latest.score}


class PracticeInput(BaseModel):
    exercise_id: str = Field(pattern="^(test-design|python|playwright|api|sql|analysis)$")
    topic_id: str | None = Field(default=None, pattern="^day-[0-9]{2}$")
    response: str = Field(min_length=1,max_length=12000)


@app.post("/api/practice/check", dependencies=[Depends(authentication_pending)])
def check_practice(body: PracticeInput, db: Session = Depends(get_db)):
    if body.topic_id and not db.get(models.Topic,body.topic_id): raise HTTPException(404,"Topic not found")
    try:
        result,query_error=review_practice(body.exercise_id,body.response)
    except ValueError as e:
        raise HTTPException(422,str(e)) from e
    record=models.PracticeAttempt(learner_id="local-learner",activity_id=body.exercise_id,topic_id=body.topic_id,response=body.response,score=result["score"],feedback_json=json.dumps(result["feedback"]))
    db.add(record);db.commit();db.refresh(record)
    return {**result,"attempt_id":record.id,"topic_id":body.topic_id,"execution_note":"Python/Playwright submissions are syntax and rubric reviewed, not executed. SQL runs only in a read-only in-memory training database." if body.exercise_id in {"python","playwright","sql"} else None,"query_error":query_error}


@app.delete("/api/learning-records", dependencies=[Depends(authentication_pending)])
def delete_records(db: Session = Depends(get_db)):
    db.query(models.Attempt).filter_by(learner_id="local-learner").delete(synchronize_session=False)
    db.query(models.Progress).filter_by(learner_id="local-learner").delete(synchronize_session=False)
    db.commit()
    return {"deleted":True}
