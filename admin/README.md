# QA Mentor AI Admin

A separate, local-first Next.js frontend for the QA Mentor AI administrative workspace. It uses the same Next.js, React and TypeScript stack as the learner frontend, with a deep cosmos green navigation treatment over a light canvas.

## Run locally

1. Copy .env.example to .env.local and adjust NEXT_PUBLIC_API_BASE_URL if needed.
2. Run npm ci --cache .npm-cache from this directory.
3. Run npm run dev.
4. Open http://localhost:5195.

The development server binds to localhost. Build output, installed dependencies and npm cache remain under this directory on D:.

## Phase 6.1 boundaries

The overview, login screen and navigation are UI foundations. Authentication and backend requests are not implemented. The login form is disabled and does not validate credentials; there is no registration. No live learner or course information is loaded, and this application does not connect to SQL Server.