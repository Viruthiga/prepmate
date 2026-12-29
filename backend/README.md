# PrepMate Backend API

REST API server built with **Node.js**, **Express**, **Supabase (PostgreSQL + Auth + RLS)**, **Zod**, and **Google Gemini**.

All routes are mounted under **`/api/v1`**.

## Endpoints Overview

| Group | Method & Path | Auth |
| --- | --- | --- |
| Health | `GET /health` | Public |
| Auth | `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `POST /api/v1/auth/forgot-password`, `POST /api/v1/auth/reset-password` | Public |
| Auth | `POST /api/v1/auth/logout`, `GET /api/v1/auth/me` | Bearer JWT |
| Profile | `GET /api/v1/profile`, `PATCH /api/v1/profile` | Bearer JWT |
| Aptitude | `GET /api/v1/questions` (hides answers) | Public |
| Practice | `GET/PUT/DELETE /api/v1/practice/attempts[/:questionId]` | Optional/Bearer JWT |
| Bookmarks | `GET /api/v1/bookmarks`, `PUT/DELETE /api/v1/bookmarks/:questionId` | Bearer JWT |
| Companies | `GET /api/v1/companies`, `GET /api/v1/companies/:id` | Public |
| Mock Tests | `GET /api/v1/tests`, `GET /api/v1/tests/:id` (hides answers) | Public |
| Mock Tests | `POST /api/v1/tests/:id/attempts`, `POST /api/v1/tests/:id/submissions` | Bearer JWT |
| Results | `GET /api/v1/results`, `GET /api/v1/results/:id` | Bearer JWT |
| Interviews | `GET /api/v1/interview-questions`, `GET/PUT/DELETE /api/v1/interview-questions/saved[/:id]` | Public / Bearer JWT |
| Resumes | `GET/PUT /api/v1/resume` (active) & `GET/POST/PUT/DELETE /api/v1/resumes[/:id]` | Bearer JWT |
| Analytics | `GET /api/v1/dashboard`, `/analytics/overview`, `/topics`, `/weekly`, `/activities` | Bearer JWT |
| AI (Gemini) | `POST /api/v1/ai/aptitude-help`, `/resume-review`, `/interview-coach` | Bearer JWT (rate-limited) |
| Contact | `POST /api/v1/contact` | Public (rate-limited) |
| Admin | `/api/v1/admin/summary`, `/users`, `/questions`, `/tests`, `/companies`, `/interview-questions` | Admin role (DB-verified) |

## Quick Start

```bash
cp .env.example .env
npm install
npm run dev
```

See [../SETUP_GUIDE.md](../SETUP_GUIDE.md) for complete Supabase and deployment instructions.
