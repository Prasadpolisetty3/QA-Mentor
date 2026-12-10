# QA Mentor AI

A local learning platform for QA automation, SDET work and data analysis. The interface uses light mode by default.

## Open the app

1. Start the backend from `PROJECT_ROOT\backend` with `configured Python executable -m uvicorn app.main:app --host 127.0.0.1 --port 5192`.
2. Start the frontend from `PROJECT_ROOT\frontend` with `npm run dev`.
3. Open [http://localhost:5191](http://localhost:5191).

The backend expects SQL Server `LOCAL_SQL_INSTANCE` and the `QAMentorAI` database. Configure the connection in `backend/.env`; see `.env.example` and `database/setup.sql`.

## Where to learn and practice

- Choose **Roadmap** in the sidebar, select a day, and read the step-by-step explanation, worked example, common mistakes, career connection and lesson practice before taking the topic check.
- Choose **Practice** in the sidebar and open one of six workbenches: boundary-focused test design, Python/pytest, Playwright, API test design, SQL, or data analysis. Select an activity card to bring up its prompt, editor and review checklist. Submit with **Check my solution** to receive rubric feedback and a next step.
- Practice coaching uses rubric results and a failed topic check to direct the next prompt toward missed skills. Repeated good work moves the learner to a stretch task. This adaptation is rule-based; it does not require or claim an AI model.
- The SQL exercise uses disposable, read-only in-memory training data. Python and Playwright submissions receive static code and rubric feedback; submitted code is not run.

## Assessments

Topic checks contain 12 equally weighted one-point questions. A 100% score is required: 12/12 passes and 11/12 or fewer fails. Pass/fail uses the unrounded percentage. Choice sets vary between questions and retakes. Question stems are still generated from topic concepts rather than a fully reviewed, hand-authored assessment bank, so treat checks as practice rather than high-stakes examinations.

## AI configuration

AI is optional. To enable the AI trainer, configure an OpenRouter key and a model ID ending in `:free` in the backend environment. No paid fallback is implemented. AI chat is not implemented yet.

## Current limitations

SQL Server connectivity, curriculum seeding and the database-backed dashboard were verified. Topic assessment and progress behavior were exercised against an isolated SQLite database. Python and Playwright code execution, a large reviewed assessment bank, AI chat, portfolio tracking and the remaining requested application pages are future work.
