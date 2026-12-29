# PrepMate – Existing Project Analysis & Full-Stack Integration Plan

> Generated after inspecting the existing Lovable frontend in `screenshot-perfect-main/`. No existing files were modified prior to this analysis.

---

## 1. Existing Frontend Structure

- **Framework**: React 19 + TanStack Start / TanStack Router (`@tanstack/react-router`, `@tanstack/react-start`) + Vite 8 + TypeScript/JSX hybrid (routes and components are mostly `.jsx`; UI primitives and config are `.tsx`/`.ts`).
- **Styling & Design System**: Tailwind CSS v4 (`@tailwindcss/vite`), Radix UI / shadcn/ui primitives (`src/components/ui/*`), `lucide-react`, custom navy/royal/lilac design tokens in `src/styles.css`, fonts `Bricolage Grotesque` & `Figtree`.
- **State & Data Fetching**: `@tanstack/react-query` via `src/hooks/useApi.js`, `SessionContext` (`src/context/SessionContext.jsx`), and `sessionStore.js` (`localStorage` / `sessionStorage`).
- **Charts & PDF**: `recharts` (`src/components/common/Charts.jsx`) and `jspdf` (`src/lib/resumePdf.js`).
- **Validation**: `zod` + `react-hook-form` (`src/lib/validation.js`).
- **Testing**: `vitest` + `@testing-library/react` (`src/test/`).

```
screenshot-perfect-main/
├── public/                 # favicon.svg, robots.txt
├── src/
│   ├── assets/             # interview.webp.asset.json, study.webp.asset.json
│   ├── components/
│   │   ├── admin/          # AdminOverview, AdminTable, QuestionFormDialog, QuestionManager, RowActions, TestFormDialog, TestManager, UserManager
│   │   ├── auth/           # AnswerSheetArt, AuthFailure, RequireAccount
│   │   ├── common/         # Charts, ConfirmDialog, DifficultyBadge, FilterSelect, FormError, FormField, Logo, PageHeader, PasswordInput, PillTabs, QueryState, SampleDataNote, SearchInput, SelectField, StatCard, StateMessage
│   │   ├── companies/      # CompanyMark, CompanyOverview
│   │   ├── dashboard/      # DashboardView
│   │   ├── home/           # HomePage, TryQuestion
│   │   ├── interview/      # InterviewList
│   │   ├── practice/       # AnswerOptions, DataTable, ExplanationPanel, PracticeTimer, QuestionCard, QuestionText
│   │   ├── resume/         # DownloadDialog, ResumeBuilder, ResumeForm, ResumeSheet, TemplatePicker
│   │   ├── tests/          # QuestionPalette, ResultsList, TestCard, TestInstructions, TestRunner, TestSession
│   │   └── ui/             # Full shadcn/ui + Radix component library
│   ├── context/            # SessionContext.jsx
│   ├── data/
│   │   ├── constants.js    # Categories, difficulties, degrees, interview types, preparation goals
│   │   ├── features.js     # Landing page features
│   │   ├── resume.js       # Resume templates, form fields, list sections, example resume
│   │   └── sample/         # companies.js, interviewQuestions.js, questions.js, tests.js
│   ├── hooks/              # useApi, useCountdown, useDebouncedValue, useElapsedTime, use-mobile
│   ├── layouts/            # AuthLayout, SiteLayout, WorkspaceLayout
│   ├── lib/                # downloadFile, format, pageHead, progress, resumeDocument, resumePdf, scoring, searchParams, utils, validation
│   ├── routes/             # TanStack Router file-based routes
│   ├── services/           # apiClient, config, sessionStore, persistentStore + domain services + sample/
│   └── test/               # Existing unit & routing tests
├── package.json
├── vite.config.ts
└── tsconfig.json
```

---

## 2. Existing Pages (Routes)

| Route | File | Access | Current State |
| --- | --- | --- | --- |
| `/` | `src/routes/index.tsx` | Public | Complete landing page with `TryQuestion` demo |
| `/features` | `src/routes/features.jsx` | Public | Complete features showcase |
| `/about` | `src/routes/about.jsx` | Public | Complete about page |
| `/contact` | `src/routes/contact.jsx` | Public | Complete form; calls `POST /contact` |
| `/login` | `src/routes/login.jsx` | Public | Complete form; requires real backend (`POST /auth/login`) |
| `/register` | `src/routes/register.jsx` | Public | Complete form; requires real backend (`POST /auth/register`) |
| `/forgot-password` | `src/routes/forgot-password.jsx` | Public | Complete form; calls `POST /auth/forgot-password` |
| `/dashboard` | `src/routes/_workspace.dashboard.jsx` | Protected | Locked until real login; calls `GET /dashboard` |
| `/aptitude` | `src/routes/_workspace.aptitude.jsx` | Public/Auth | Uses sample data when `VITE_API_BASE_URL` is unset |
| `/companies` | `src/routes/_workspace.companies.index.jsx` | Public/Auth | Uses sample data for 5 companies |
| `/companies/$companyId` | `src/routes/_workspace.companies.$companyId.jsx` | Public/Auth | Tabs: Overview, Aptitude, Technical, HR, Mock Tests |
| `/mock-tests` | `src/routes/_workspace.mock-tests.index.jsx` | Public/Auth | Lists mock tests + recent results |
| `/mock-tests/$testId` | `src/routes/mock-tests.$testId.jsx` | Public/Auth | Distraction-free test instructions + runner + palette + timer |
| `/mock-tests/results/$resultId` | `src/routes/_workspace.mock-tests.results.$resultId.jsx` | Public/Auth | Detailed score breakdown + filterable answer review |
| `/interview` | `src/routes/_workspace.interview.jsx` | Public/Auth | Technical, HR, Programming tabs + search + topic + saved filter |
| `/resume` | `src/routes/_workspace.resume.jsx` | Public/Auth | 3 templates (Classic, Modern, Sidebar), autosave, live preview, jsPDF export |
| `/admin` | `src/routes/_workspace.admin.jsx` | Admin only | Locked until admin login; Overview, Students, Questions, Mock tests tabs |

> **Important**: `src/routeTree.gen.ts` is auto-generated by TanStack Router and must not be manually edited. Password reset recovery links will be handled directly inside `/forgot-password` when Supabase redirects back with recovery tokens.

---

## 3. Existing Forms, Buttons & Sample Data

- **Auth forms**: Login (`email`, `password`, `remember`), Register (`fullName`, `email`, `password`, `confirmPassword`, `college`, `degree`, `graduationYear`), Forgot Password (`email`).
- **Contact form**: `name`, `email`, `message`.
- **Aptitude practice**: Area tabs, search, difficulty filter, answer status filter, practice timer, Check Answer / Try Again buttons.
- **Mock tests**: Category tabs, Start Test, Answer options, Clear Answer, Mark for Review, Previous/Next, Question Palette jump, Submit confirmation, Auto-submit on timer expiration.
- **Interview prep**: Type tabs (technical/hr/programming), search, topic filter, Saved Only toggle, accordion answers, bookmark button.
- **Resume builder**: Template picker, Personal details + 6 repeatable sections (`education`, `skills`, `projects`, `experience`, `certifications`, `achievements`), Load Example, Clear Everything, autosave, live A4 preview, Download PDF / Print dialog.
- **Admin**: User suspend/reactivate/delete, Question create/edit/delete, Mock test create/edit/delete.
- **Sample data** (`src/data/sample/`):
  - `companies.js`: 5 companies (`tcs`, `infosys`, `wipro`, `accenture`, `cognizant`).
  - `questions.js`: 45 questions (9 quantitative, 8 logical, 8 verbal, 7 data interpretation with tables, 12 technical — wait: 44 total, verified during seed creation).
  - `interviewQuestions.js`: 23 questions (9 technical, 7 HR, 7 programming with Python code snippets).
  - `tests.js`: 9 mock tests (2 aptitude, 1 technical, 1 full-length, 5 company-specific).

---

## 4. Existing API Services & Gaps

Every existing service calls `src/services/apiClient.js` using `VITE_API_BASE_URL` and `Authorization: Bearer <token>`. When `VITE_API_BASE_URL` is empty, public practice screens fall back to `src/services/sample/sampleApi.js`, while auth, dashboard, contact, and admin require a real backend.

### Missing Functionality Identified
1. **No backend server exists** — Express REST API with `/api/v1` prefix must be built.
2. **No Supabase schema, migrations, or RLS policies** — PostgreSQL tables, indexes, triggers, safe views, and RLS must be created in `supabase/migrations/`.
3. **No real authentication flow** — Supabase Auth registration, login, logout, email verification handling, password reset recovery, and profile editing.
4. **No server-side mock test security** — Current `TestSession.jsx` tracks timing client-side only; backend must create attempts, enforce server-side timing, prevent duplicate submission, hide `correct_answer` pre-submission, and compute scores + negative marking server-side.
5. **No multi-resume CRUD or Languages section** — `resumeService.js` currently supports only a single `GET/PUT /resume`; add `GET/POST/PUT/DELETE /resumes` alongside backward-compatible `GET/PUT /resume`, plus `languages` in the resume builder.
6. **No aptitude question bookmarking UI** — `QuestionCard.jsx` needs a non-intrusive bookmark toggle backed by the `bookmarks` table.
7. **No Gemini AI Career Assistant** — Backend Gemini service + `/api/v1/ai/*` endpoints + subtle UI triggers on Aptitude, Resume Builder, and Interview Prep.
8. **No profile completion / activity logs / AI usage tracking / contact persistence** — Needed for real dashboard stats and auditability.
9. **No admin management for companies & interview questions** — Add backend endpoints for complete admin coverage.
10. **No `.env.example` or Postman collection** — Needed for smooth local setup, evaluation, and deployment.

---

## 5. Required Backend Modules (`backend/src/`)

- `config/`: `env.js`, `supabase.js`
- `middleware/`: `authMiddleware.js`, `adminMiddleware.js`, `errorMiddleware.js`, `validateMiddleware.js`, `rateLimitMiddleware.js`
- `services/`: `scoringService.js`, `analyticsService.js`, `geminiService.js`
- `utils/`: `response.js`, `mappers.js`
- `controllers/` & `routes/` (all mounted at `/api/v1`):
  1. `auth` — register, login, logout, forgot-password, reset-password, me
  2. `profile` — get/update authenticated student profile
  3. `aptitude` — list questions (safe view without answers), practice attempts, submit/clear attempt, bookmarks
  4. `company` — list/get companies
  5. `test` — list/get tests (no answers), start server-tracked attempt, submit attempt (server-graded), list/get results
  6. `interview` — list interview questions, get/toggle saved bookmarks
  7. `resume` — backward-compatible `/resume` (GET/PUT) + full `/resumes` CRUD
  8. `analytics` — `/dashboard`, `/analytics/overview`, `/analytics/topics`, `/analytics/weekly`, `/analytics/activities`
  9. `ai` — `/ai/aptitude-help`, `/ai/resume-review`, `/ai/interview-coach`
  10. `contact` — `POST /contact`
  11. `admin` — summary, users CRUD, questions CRUD, tests CRUD, companies CRUD, interview questions CRUD

---

## 6. Required Database Tables (`supabase/migrations/`)

1. `profiles` (UUID PK referencing `auth.users(id)`, `full_name`, `email`, `college_name`, `degree`, `department`, `graduation_year`, `role`, `status`, timestamps)
2. `companies` (`id`, `slug`, `name`, `full_name`, `headquarters`, `founded`, `summary`, `description`, `selection_process` JSONB, `roles` JSONB, `skills` JSONB, `focus_topics` JSONB, `logo_url`, `created_at`)
3. `questions` (`id`, `slug`, `question_text`, `options` JSONB, `correct_answer`, `explanation`, `category`, `topic`, `difficulty`, `marks`, `company_id`, `company_slugs` JSONB, `data_table` JSONB, `is_illustrative`, `created_at`)
4. `tests` (`id`, `slug`, `title`, `description`, `category`, `company_id`, `difficulty`, `duration_minutes`, `negative_marks`, `total_questions`, `total_marks`, `is_active`, `created_at`)
5. `test_questions` (`id`, `test_id`, `question_id`, `question_order`, `marks`)
6. `test_attempts` (`id`, `user_id`, `test_id`, `status`, `started_at`, `expires_at`, `submitted_at`, `score`, `total_marks`, `correct_count`, `incorrect_count`, `unanswered_count`, `accuracy`, `score_percent`, `time_taken`)
7. `test_answers` (`id`, `attempt_id`, `question_id`, `selected_option`, `is_correct`, `marks_awarded`)
8. `practice_attempts` (`id`, `user_id`, `question_id`, `selected_option`, `is_correct`, `seconds_taken`, `attempted_at`, `updated_at`) — supports the existing aptitude practice flow & dashboard metrics
9. `interview_questions` (`id`, `slug`, `question`, `sample_answer`, `code_snippet`, `tips` JSONB, `category`, `topic`, `difficulty`, `company_slugs` JSONB, `is_illustrative`, `created_at`)
10. `bookmarks` (`id`, `user_id`, `question_id`, `interview_question_id`, `created_at`) — supports both aptitude and interview bookmarks cleanly
11. `resumes` (`id`, `user_id`, `title`, `resume_data` JSONB, `template_name`, `created_at`, `updated_at`)
12. `activity_logs` (`id`, `user_id`, `activity_type`, `description`, `created_at`)
13. `ai_usage_logs` (`id`, `user_id`, `feature`, `created_at`)
14. `contact_messages` (`id`, `name`, `email`, `message`, `created_at`)

Plus a safe PostgreSQL view `public_questions` (and `public_test_questions`) that explicitly omits `correct_answer` and `explanation` so answers are never exposed before submission.

---

## 7. Security & RLS Architecture

- Supabase Auth handles passwords, email verification, and password resets — no custom password storage.
- Express `authMiddleware` verifies the Bearer token using Supabase (`auth.getUser(token)`) and attaches the verified `req.user` from `profiles`. Client-supplied user IDs are never trusted.
- Express `adminMiddleware` verifies `req.user.role === 'admin'` and `status === 'active'` from the database on every `/admin/*` endpoint.
- Service role (`SUPABASE_SECRET_KEY`) exists exclusively on the backend and is never sent to or bundled in the frontend.
- RLS is enabled on every table:
  - Students can only read/update their own `profiles` (and a trigger prevents modifying `role` or `status`).
  - Students can only manage their own `practice_attempts`, `test_attempts`, `test_answers`, `bookmarks`, and `resumes`.
  - Students can only read their own `activity_logs` and `ai_usage_logs`.
  - `questions` (which holds `correct_answer`) is NOT directly selectable by `anon`/`authenticated` student roles — only admins or the backend service role can read `correct_answer`; students read via the `public_questions` view or Express `/api/v1/questions`.
  - `companies`, `tests`, `test_questions`, `interview_questions` are read-only for students and writable only by admins.
  - `contact_messages` allows public inserts (rate-limited via backend) and admin-only reads.

---

## 8. Development Sequence

1. Write `PROJECT_ANALYSIS.md` (this document).
2. Create `supabase/migrations/` (schema, RLS policies & security triggers, seed data covering all prompt topics & companies).
3. Build `backend/` configuration, middleware, utilities, and services (`scoringService`, `analyticsService`, `geminiService`).
4. Implement all Express controllers and routes under `/api/v1`.
5. Integrate the existing frontend seamlessly (preserving visual design while adding `.env.example`, AI assistant panels, profile dialog, password reset handling, bookmarking, multi-resume selector, languages section, and server-tracked mock test attempts).
6. Add `backend/README.md`, `SETUP_GUIDE.md`, and `backend/PrepMate.postman_collection.json`.
7. Perform static verification across backend and frontend, check for security issues, and report exact next steps to run with Node.js + Supabase + Gemini.
