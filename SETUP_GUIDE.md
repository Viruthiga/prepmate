# PrepMate – Full-Stack Setup & Deployment Guide

PrepMate is a full-stack campus placement preparation platform built with:
- **Frontend**: Existing Lovable React + TanStack Start + Tailwind CSS v4 app (`src/`)
- **Backend**: Node.js + Express REST API under `/api/v1` (`backend/`)
- **Database & Auth**: Supabase PostgreSQL + Supabase Auth + Row Level Security (`supabase/migrations/`)
- **AI**: Google Gemini API via the backend only (`GEMINI_API_KEY`)

---

## 1. Prerequisites

- **Node.js 18+** (LTS recommended) and **npm**
- A free **Supabase** project (https://supabase.com)
- A **Google Gemini API key** from Google AI Studio (https://aistudio.google.com)

---

## 2. Set Up Supabase Database & Security

1. Open your Supabase project dashboard → **SQL Editor**.
2. Run each migration file in order:
   1. `supabase/migrations/001_initial_schema.sql`
   2. `supabase/migrations/002_rls_policies.sql`
   3. `supabase/migrations/003_seed_data.sql`
3. In **Authentication → URL Configuration**:
   - Set **Site URL** to `http://localhost:5173` (update to your Vercel URL in production).
   - Add redirect URLs:
     - `http://localhost:5173/login`
     - `http://localhost:5173/forgot-password`
4. Copy your project credentials from **Settings → API**:
   - Project URL → `SUPABASE_URL`
   - Publishable / anon key → `SUPABASE_PUBLISHABLE_KEY`
   - Secret / service_role key → `SUPABASE_SECRET_KEY` (**backend only!**)

### Creating an Admin Account Securely

All registrations default to `role = 'student'`. To promote one trusted account to administrator:
1. Register normally through the app (or create the user in Supabase Auth).
2. Run this in the Supabase **SQL Editor**:
   ```sql
   UPDATE public.profiles
   SET role = 'admin'
   WHERE email = 'your-admin-email@example.com';
   ```
Students cannot change their own `role` or `status` via API or Supabase RLS (`trg_profiles_prevent_escalation` blocks it).

---

## 3. Configure & Start the Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

Fill in `backend/.env`:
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

Health check: open `http://localhost:5000/health`.

---

## 4. Configure & Start the Frontend

From the project root (`screenshot-perfect-main/`):

```bash
cp .env.example .env
npm install
npm run dev
```

Make sure `.env` contains:
```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

> Never put `SUPABASE_SECRET_KEY` or `GEMINI_API_KEY` in the frontend `.env`!

---

## 5. Run Existing Frontend Tests

```bash
npm test
npm run build
```

---

## 6. Test the API with Postman

Import `backend/PrepMate.postman_collection.json` into Postman.
- Set the collection variable `baseUrl` = `http://localhost:5000/api/v1`.
- Run **Auth → Login**; its test script automatically saves `token` for protected requests.

---

## 7. Deployment

### Backend → Render
- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Environment variables: `PORT`, `NODE_ENV=production`, `CLIENT_URL=https://your-vercel-app.vercel.app`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `GEMINI_API_KEY`, `GEMINI_MODEL`.

### Frontend → Vercel
- Root directory: `.` (the `screenshot-perfect-main` folder containing `package.json`)
- Environment variable: `VITE_API_BASE_URL=https://your-render-backend.onrender.com/api/v1`

---

## 8. Notes on Data & Lovable Sync

- All seeded aptitude, company, and interview questions are **original illustrative examples** (`is_illustrative = true`) and are not claimed to be official company past-year exam papers.
- If you previously connected this folder to Lovable, note that `AGENTS.md` advises managing `supabase/migrations/` in Lovable when using Lovable Cloud. Since this setup uses your own standalone Supabase + Express backend, keep `supabase/migrations/` under your own Git version control.
