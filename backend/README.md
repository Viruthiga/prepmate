# PrepMate Backend API

## 1. Project Introduction
PrepMate is an AI-powered placement preparation and resume-building platform for college students. This `backend/` service provides the REST API, Supabase Auth + JWT verification, PostgreSQL/RLS integration, server-graded timed mock tests, analytics, admin management, and Google Gemini AI assistance.

## 2. Technology Stack
- **Runtime & Framework**: Node.js (>=18) + Express.js (ES Modules)
- **Database & Auth**: Supabase PostgreSQL + Supabase Auth + Row Level Security (RLS) + Supabase Storage
- **AI**: Google Gemini API (`GEMINI_MODEL`, default `gemini-2.5-flash`)
- **Validation & Security**: Zod, Helmet, CORS, `express-rate-limit`, `dotenv`
- **Testing**: Node.js built-in test runner (`node --test`) + Postman collection

## 3. Folder Structure
```text
backend/
├── src/
│   ├── config/         # env.js (Zod env validation), supabase.js (admin, public, user-scoped clients)
│   ├── controllers/    # Route handlers for auth, profile, aptitude, companies, tests, interviews, resumes, analytics, ai, admin, contact
│   ├── middleware/     # authMiddleware.js, adminMiddleware.js, validateMiddleware.js, rateLimitMiddleware.js, errorMiddleware.js
│   ├── routes/         # Express routers mounted under /api/v1
│   ├── services/       # scoringService.js, analyticsService.js, geminiService.js
│   ├── utils/          # mappers.js, response.js
│   ├── app.js          # Express app setup (Helmet, CORS, rate limit, /health, /api/v1)
│   └── server.js       # Server startup
├── tests/              # Automated backend unit & API security tests
├── .env.example        # Environment variable template
├── package.json
└── PrepMate.postman_collection.json
```

## 4. Installation Instructions
```bash
cd backend
npm install
```

## 5. Environment Variable Setup
Copy `.env.example` to `.env` and fill in your credentials (never commit `.env`):
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
SUPABASE_SECRET_KEY=YOUR_SECRET_SERVICE_ROLE_KEY
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
GEMINI_MODEL=gemini-2.5-flash
```
Required variables are validated on startup via Zod (`src/config/env.js`).

## 6. Supabase Project Configuration
1. Create a project at https://supabase.com.
2. In **Authentication -> URL Configuration**, set **Site URL** to `http://localhost:5173` and add redirect URLs `http://localhost:5173/login` and `http://localhost:5173/forgot-password`.
3. Copy Project URL, Publishable/Anon key, and Secret/Service Role key from **Settings -> API**.

## 7. Database Schema & 8. SQL Migration Instructions
Run the SQL files in `supabase/migrations/` in order inside the Supabase **SQL Editor**:
1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/migrations/002_rls_policies.sql`
3. `supabase/migrations/003_seed_data.sql`
4. `supabase/migrations/004_enhancements.sql`

Core tables: `profiles`, `companies`, `questions` (+ `public_questions` view hiding answers), `tests`, `test_questions`, `test_attempts`, `test_answers`, `practice_attempts`, `interview_questions`, `bookmarks`, `resumes`, `activity_logs`, `ai_usage_logs`, `ai_conversations`, `ai_messages`, `contact_messages`, plus Storage buckets (`avatars`, `resumes` [private], `company-logos`).

## 9. Authentication Workflow
1. Student registers via `POST /api/v1/auth/register` -> Supabase Auth creates user -> trigger/upsert creates `profiles` row with `role = 'student'`.
2. Student logs in via `POST /api/v1/auth/login` -> receives Supabase JWT `token`.
3. Protected requests send `Authorization: Bearer <token>`.
4. `requireAuth` verifies the token via `supabaseAdmin.auth.getUser(token)`, loads the active `profiles` row, and attaches `req.user` and `req.supabase` (RLS-scoped client).
5. `requireAdmin` independently checks `role === 'admin'` and `status === 'active'` in PostgreSQL.

## 10. API Endpoint Documentation (`/api/v1`)
- **Health**: `GET /health`
- **Auth**: `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `POST /auth/forgot-password`, `POST /auth/reset-password`, `GET /auth/me`
- **Profile**: `GET /profile`, `PATCH /profile`, `GET /profiles/me`, `PUT /profiles/me`
- **Aptitude**: `GET /questions`, `GET /questions/categories`, `GET /questions/:id`, `POST /questions/:id/answer`, `GET/PUT/DELETE /practice/attempts[/:questionId]`, `GET/PUT/DELETE /bookmarks[/:questionId]`
- **Companies**: `GET /companies`, `GET /companies/:id`, `GET /companies/:id/questions`
- **Mock Tests**: `GET /tests`, `GET /tests/:id`, `POST /tests/:id/attempts`, `POST /tests/:id/submissions`, `GET /attempts/history`, `GET /attempts/:id`, `PUT /attempts/:id/answers`, `POST /attempts/:id/submit`, `GET /results`, `GET /results/:id`
- **Interviews**: `GET /interview-questions` (`GET /interviews`), `GET /interviews/:id`, `GET /interview-questions/saved` (`GET /interviews/bookmarks`), `PUT /interview-questions/saved/:id` (`POST /interviews/:id/bookmark`), `DELETE /interview-questions/saved/:id` (`DELETE /interviews/:id/bookmark`)
- **Resumes**: `GET/PUT /resume`, `GET/POST /resumes`, `GET/PUT/DELETE /resumes/:id`
- **Analytics**: `GET /dashboard` (`GET /analytics/dashboard`), `GET /analytics/overview`, `GET /analytics/performance`, `GET /analytics/topics`, `GET /analytics/weak-topics`, `GET /analytics/weekly`, `GET /analytics/activities`
- **AI (Gemini)**: `POST /ai/aptitude-help` (`/ai/aptitude-assistant`), `POST /ai/resume-review` (`/ai/resume-analysis`), `POST /ai/interview-coach` (`/ai/interview-assistant`), `POST /ai/study-plan`, `GET /ai/conversations`, `GET /ai/conversations/:id`
- **Contact**: `POST /contact`
- **Admin**: `GET /admin/summary` (`/admin/dashboard`), `GET/PATCH/DELETE /admin/users[/:id]`, `GET/POST/PUT/DELETE /admin/questions[/:id]`, `POST /admin/questions/bulk`, `GET/POST/PUT/DELETE /admin/tests[/:id]`, `POST/PUT/DELETE /admin/companies[/:id]`, `POST/PUT/DELETE /admin/interview-questions[/:id]`

## 11. Request & Response Example
```json
// POST /api/v1/questions/q-1/answer
{ "selected": 1, "secondsTaken": 18 }

// 200 OK
{
  "selected": 1,
  "secondsTaken": 18,
  "correct": true,
  "correctIndex": 1,
  "explanation": "Step-by-step explanation..."
}
```

## 12. How to Run the Backend
```bash
npm run dev   # development with --watch
npm start     # production
```

## 13. How to Connect the Frontend
In the root `.env` (next to `package.json`), set:
```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```
Then run `npm run dev` in the root directory.

## 14. How to Test APIs
- **Automated tests**:
  ```bash
  cd backend
  npm test
  ```
- **Postman**: Import `backend/PrepMate.postman_collection.json`, set `baseUrl = http://localhost:5000/api/v1`, and run **Auth -> Login** to populate `token`.

## 15. Deployment Instructions
- **Backend (Render)**: Use the root `render.yaml` blueprint (rootDir `backend`, build `npm install`, start `npm start`, health check `/health`). Set `CLIENT_URL` to your Vercel frontend URL and configure Supabase + Gemini secrets in Render's Environment dashboard.
- **Frontend (Vercel)**: Deploy the root directory (`package.json`) and set `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api/v1`.
