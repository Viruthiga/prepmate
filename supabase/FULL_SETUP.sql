-- ============================================================================
-- PrepMate Complete Supabase Database Setup (Schema + RLS + Seed Data)
-- Paste this entire file into Supabase SQL Editor and click RUN once.
-- Safe to re-run (idempotent).
-- ============================================================================

-- PrepMate Initial Database Schema
-- Compatible with Supabase PostgreSQL
-- Idempotent: safe to run repeatedly without recreating existing tables.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =============================================================================
-- HELPER FUNCTIONS & TRIGGERS
-- =============================================================================

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- =============================================================================
-- 1. PROFILES (linked 1:1 with Supabase auth.users)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL UNIQUE,
  college_name TEXT NOT NULL DEFAULT '',
  degree TEXT NOT NULL DEFAULT '',
  department TEXT NOT NULL DEFAULT '',
  graduation_year INTEGER CHECK (graduation_year IS NULL OR (graduation_year >= 1990 AND graduation_year <= 2100)),
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_status ON public.profiles(status);

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Prevent students from ever escalating their own role or reactivating a suspended account.
-- Trusted backend/SQL editor runs as postgres/service_role which bypasses this check.
CREATE OR REPLACE FUNCTION public.prevent_profile_privilege_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_jwt_role TEXT;
BEGIN
  v_jwt_role := COALESCE(
    NULLIF(current_setting('request.jwt.claim.role', true), ''),
    NULLIF(current_setting('request.jwt.claims', true), '')::JSONB ->> 'role',
    ''
  );
  IF v_jwt_role IN ('authenticated', 'anon') THEN
    IF NEW.role IS DISTINCT FROM OLD.role THEN
      RAISE EXCEPTION 'You are not permitted to modify account role.';
    END IF;
    IF NEW.status IS DISTINCT FROM OLD.status THEN
      RAISE EXCEPTION 'You are not permitted to modify account status.';
    END IF;
    IF NEW.email IS DISTINCT FROM OLD.email THEN
      RAISE EXCEPTION 'Email changes must go through authentication.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_prevent_escalation ON public.profiles;
CREATE TRIGGER trg_profiles_prevent_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_profile_privilege_escalation();

-- Automatically create a student profile when a new Supabase Auth user signs up.
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (
    id,
    full_name,
    email,
    college_name,
    degree,
    department,
    graduation_year,
    role,
    status
  )
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'college_name', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'degree', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'department', ''),
    NULLIF(NEW.raw_user_meta_data ->> 'graduation_year', '')::INTEGER,
    'student',
    'active'
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = CASE WHEN public.profiles.full_name = '' THEN EXCLUDED.full_name ELSE public.profiles.full_name END;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_auth_user();

-- =============================================================================
-- 2. COMPANIES
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  full_name TEXT NOT NULL DEFAULT '',
  headquarters TEXT NOT NULL DEFAULT '',
  founded INTEGER,
  description TEXT NOT NULL DEFAULT '',
  selection_process JSONB NOT NULL DEFAULT '[]'::JSONB,
  roles JSONB NOT NULL DEFAULT '[]'::JSONB,
  skills JSONB NOT NULL DEFAULT '[]'::JSONB,
  focus_topics JSONB NOT NULL DEFAULT '[]'::JSONB,
  logo_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_companies_slug ON public.companies(slug);
CREATE INDEX IF NOT EXISTS idx_companies_name ON public.companies(name);

DROP TRIGGER IF EXISTS trg_companies_updated_at ON public.companies;
CREATE TRIGGER trg_companies_updated_at
  BEFORE UPDATE ON public.companies
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- =============================================================================
-- 3. QUESTIONS (Aptitude + Technical MCQ bank)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  question_text TEXT NOT NULL,
  options JSONB NOT NULL CHECK (jsonb_typeof(options) = 'array' AND jsonb_array_length(options) >= 2),
  correct_answer INTEGER NOT NULL CHECK (correct_answer >= 0),
  explanation TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL CHECK (category IN ('quantitative', 'logical', 'verbal', 'data-interpretation', 'technical')),
  topic TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  marks NUMERIC(6,2) NOT NULL DEFAULT 1 CHECK (marks > 0),
  company_id UUID REFERENCES public.companies(id) ON DELETE SET NULL,
  company_slugs JSONB NOT NULL DEFAULT '[]'::JSONB,
  data_table JSONB,
  is_illustrative BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_questions_category ON public.questions(category);
CREATE INDEX IF NOT EXISTS idx_questions_topic ON public.questions(topic);
CREATE INDEX IF NOT EXISTS idx_questions_difficulty ON public.questions(difficulty);
CREATE INDEX IF NOT EXISTS idx_questions_company_id ON public.questions(company_id);
CREATE INDEX IF NOT EXISTS idx_questions_company_slugs ON public.questions USING GIN (company_slugs);

DROP TRIGGER IF EXISTS trg_questions_updated_at ON public.questions;
CREATE TRIGGER trg_questions_updated_at
  BEFORE UPDATE ON public.questions
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Safe student-facing view: NEVER exposes correct_answer or explanation.
CREATE OR REPLACE VIEW public.public_questions AS
SELECT
  id,
  slug,
  question_text,
  options,
  category,
  topic,
  difficulty,
  marks,
  company_id,
  company_slugs,
  data_table,
  is_illustrative,
  created_at
FROM public.questions;

-- =============================================================================
-- 4. TESTS (Mock tests)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.tests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL CHECK (category IN ('aptitude', 'technical', 'company', 'full-length')),
  difficulty TEXT NOT NULL DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  company_id UUID REFERENCES public.companies(id) ON DELETE SET NULL,
  duration_minutes INTEGER NOT NULL CHECK (duration_minutes >= 1 AND duration_minutes <= 240),
  negative_marks NUMERIC(6,2) NOT NULL DEFAULT 0 CHECK (negative_marks >= 0),
  total_questions INTEGER NOT NULL DEFAULT 0 CHECK (total_questions >= 0),
  total_marks NUMERIC(8,2) NOT NULL DEFAULT 0 CHECK (total_marks >= 0),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tests_category ON public.tests(category);
CREATE INDEX IF NOT EXISTS idx_tests_company_id ON public.tests(company_id);
CREATE INDEX IF NOT EXISTS idx_tests_is_active ON public.tests(is_active);

DROP TRIGGER IF EXISTS trg_tests_updated_at ON public.tests;
CREATE TRIGGER trg_tests_updated_at
  BEFORE UPDATE ON public.tests
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- =============================================================================
-- 5. TEST_QUESTIONS (Mapping tests <-> questions in explicit order)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.test_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_id UUID NOT NULL REFERENCES public.tests(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
  question_order INTEGER NOT NULL CHECK (question_order >= 0),
  marks NUMERIC(6,2) NOT NULL DEFAULT 1 CHECK (marks > 0),
  UNIQUE (test_id, question_id),
  UNIQUE (test_id, question_order)
);

CREATE INDEX IF NOT EXISTS idx_test_questions_test_id ON public.test_questions(test_id);
CREATE INDEX IF NOT EXISTS idx_test_questions_question_id ON public.test_questions(question_id);

-- =============================================================================
-- 6. TEST_ATTEMPTS (Server-tracked mock test sessions & results)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.test_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  test_id UUID NOT NULL REFERENCES public.tests(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'submitted')),
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  submitted_at TIMESTAMPTZ,
  score NUMERIC(8,2) NOT NULL DEFAULT 0,
  total_marks NUMERIC(8,2) NOT NULL DEFAULT 0,
  total_questions INTEGER NOT NULL DEFAULT 0,
  attempted_count INTEGER NOT NULL DEFAULT 0,
  correct_count INTEGER NOT NULL DEFAULT 0,
  incorrect_count INTEGER NOT NULL DEFAULT 0,
  unanswered_count INTEGER NOT NULL DEFAULT 0,
  score_percent NUMERIC(5,2) NOT NULL DEFAULT 0,
  accuracy NUMERIC(5,2) NOT NULL DEFAULT 0,
  time_taken INTEGER NOT NULL DEFAULT 0, -- seconds
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_test_attempts_user_id ON public.test_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_test_attempts_test_id ON public.test_attempts(test_id);
CREATE INDEX IF NOT EXISTS idx_test_attempts_submitted_at ON public.test_attempts(submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_test_attempts_user_status ON public.test_attempts(user_id, status);

-- =============================================================================
-- 7. TEST_ANSWERS (Per-question submitted answers & marks)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.test_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id UUID NOT NULL REFERENCES public.test_attempts(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
  selected_option INTEGER,
  is_correct BOOLEAN NOT NULL DEFAULT FALSE,
  marks_awarded NUMERIC(6,2) NOT NULL DEFAULT 0,
  UNIQUE (attempt_id, question_id)
);

CREATE INDEX IF NOT EXISTS idx_test_answers_attempt_id ON public.test_answers(attempt_id);
CREATE INDEX IF NOT EXISTS idx_test_answers_question_id ON public.test_answers(question_id);

-- =============================================================================
-- 8. PRACTICE_ATTEMPTS (Individual aptitude practice history per student)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.practice_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
  selected_option INTEGER NOT NULL,
  is_correct BOOLEAN NOT NULL,
  seconds_taken INTEGER NOT NULL DEFAULT 0 CHECK (seconds_taken >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, question_id)
);

CREATE INDEX IF NOT EXISTS idx_practice_attempts_user_id ON public.practice_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_practice_attempts_updated_at ON public.practice_attempts(updated_at DESC);

DROP TRIGGER IF EXISTS trg_practice_attempts_updated_at ON public.practice_attempts;
CREATE TRIGGER trg_practice_attempts_updated_at
  BEFORE UPDATE ON public.practice_attempts
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- =============================================================================
-- 9. INTERVIEW_QUESTIONS
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.interview_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  question TEXT NOT NULL,
  sample_answer TEXT NOT NULL,
  code_snippet TEXT,
  tips JSONB NOT NULL DEFAULT '[]'::JSONB,
  category TEXT NOT NULL CHECK (category IN ('technical', 'hr', 'programming')),
  topic TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  company_slugs JSONB NOT NULL DEFAULT '[]'::JSONB,
  is_illustrative BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_interview_questions_category ON public.interview_questions(category);
CREATE INDEX IF NOT EXISTS idx_interview_questions_topic ON public.interview_questions(topic);
CREATE INDEX IF NOT EXISTS idx_interview_questions_difficulty ON public.interview_questions(difficulty);
CREATE INDEX IF NOT EXISTS idx_interview_questions_company_slugs ON public.interview_questions USING GIN (company_slugs);

DROP TRIGGER IF EXISTS trg_interview_questions_updated_at ON public.interview_questions;
CREATE TRIGGER trg_interview_questions_updated_at
  BEFORE UPDATE ON public.interview_questions
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- =============================================================================
-- 10. BOOKMARKS (Supports aptitude questions & interview questions)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  question_id UUID REFERENCES public.questions(id) ON DELETE CASCADE,
  interview_question_id UUID REFERENCES public.interview_questions(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_bookmark_target CHECK (
    (question_id IS NOT NULL AND interview_question_id IS NULL) OR
    (question_id IS NULL AND interview_question_id IS NOT NULL)
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_bookmarks_user_question
  ON public.bookmarks(user_id, question_id)
  WHERE question_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_bookmarks_user_interview_question
  ON public.bookmarks(user_id, interview_question_id)
  WHERE interview_question_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_bookmarks_user_id ON public.bookmarks(user_id);

-- =============================================================================
-- 11. RESUMES
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.resumes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'My Resume',
  resume_data JSONB NOT NULL DEFAULT '{}'::JSONB,
  template_name TEXT NOT NULL DEFAULT 'modern' CHECK (template_name IN ('classic', 'modern', 'sidebar')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_resumes_user_id ON public.resumes(user_id);
CREATE INDEX IF NOT EXISTS idx_resumes_updated_at ON public.resumes(updated_at DESC);

DROP TRIGGER IF EXISTS trg_resumes_updated_at ON public.resumes;
CREATE TRIGGER trg_resumes_updated_at
  BEFORE UPDATE ON public.resumes
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- =============================================================================
-- 12. ACTIVITY_LOGS
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL,
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_user_id ON public.activity_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON public.activity_logs(created_at DESC);

-- =============================================================================
-- 13. AI_USAGE_LOGS
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.ai_usage_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  feature TEXT NOT NULL CHECK (feature IN ('aptitude_assistant', 'resume_review', 'interview_coach')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_usage_logs_user_id ON public.ai_usage_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_usage_logs_created_at ON public.ai_usage_logs(created_at DESC);

-- =============================================================================
-- 14. CONTACT_MESSAGES
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- PrepMate Row Level Security (RLS) Policies
-- Strictly separates student data, official question banks (answers hidden), and admin privileges.

-- Helper: check if the currently authenticated JWT belongs to an active admin.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
      AND status = 'active'
  );
$$;

-- =============================================================================
-- ENABLE RLS ON ALL TABLES
-- =============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.practice_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_usage_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- PROFILES
-- =============================================================================

DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Admins can update any profile" ON public.profiles;
CREATE POLICY "Admins can update any profile"
  ON public.profiles FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete profiles" ON public.profiles;
CREATE POLICY "Admins can delete profiles"
  ON public.profiles FOR DELETE
  USING (public.is_admin());

-- =============================================================================
-- COMPANIES (public read, admin write)
-- =============================================================================

DROP POLICY IF EXISTS "Anyone can read companies" ON public.companies;
CREATE POLICY "Anyone can read companies"
  ON public.companies FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "Admins can insert companies" ON public.companies;
CREATE POLICY "Admins can insert companies"
  ON public.companies FOR INSERT
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update companies" ON public.companies;
CREATE POLICY "Admins can update companies"
  ON public.companies FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete companies" ON public.companies;
CREATE POLICY "Admins can delete companies"
  ON public.companies FOR DELETE
  USING (public.is_admin());

-- =============================================================================
-- QUESTIONS (correct_answer hidden from students! Only admins can read/write directly.)
-- Students use the safe `public_questions` view or Express backend `/api/v1/questions`.
-- =============================================================================

DROP POLICY IF EXISTS "Only admins can read raw questions with answers" ON public.questions;
CREATE POLICY "Only admins can read raw questions with answers"
  ON public.questions FOR SELECT
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can insert questions" ON public.questions;
CREATE POLICY "Admins can insert questions"
  ON public.questions FOR INSERT
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update questions" ON public.questions;
CREATE POLICY "Admins can update questions"
  ON public.questions FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete questions" ON public.questions;
CREATE POLICY "Admins can delete questions"
  ON public.questions FOR DELETE
  USING (public.is_admin());

-- Explicitly expose safe view without correct_answer/explanation.
-- Keep default security_definer behavior so students can query public_questions safely
-- without gaining SELECT access to the underlying `questions` table.
REVOKE ALL ON public.questions FROM anon;
REVOKE SELECT ON public.questions FROM authenticated;
GRANT SELECT ON public.public_questions TO anon, authenticated;

-- =============================================================================
-- TESTS & TEST_QUESTIONS (public read of active tests, admin write)
-- =============================================================================

DROP POLICY IF EXISTS "Anyone can read active tests" ON public.tests;
CREATE POLICY "Anyone can read active tests"
  ON public.tests FOR SELECT
  USING (is_active = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "Admins can insert tests" ON public.tests;
CREATE POLICY "Admins can insert tests"
  ON public.tests FOR INSERT
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update tests" ON public.tests;
CREATE POLICY "Admins can update tests"
  ON public.tests FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete tests" ON public.tests;
CREATE POLICY "Admins can delete tests"
  ON public.tests FOR DELETE
  USING (public.is_admin());

DROP POLICY IF EXISTS "Anyone can read test_questions" ON public.test_questions;
CREATE POLICY "Anyone can read test_questions"
  ON public.test_questions FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "Admins can manage test_questions" ON public.test_questions;
CREATE POLICY "Admins can manage test_questions"
  ON public.test_questions FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- =============================================================================
-- TEST_ATTEMPTS & TEST_ANSWERS (students read own only; writes go through backend)
-- =============================================================================

DROP POLICY IF EXISTS "Users can view own test attempts" ON public.test_attempts;
CREATE POLICY "Users can view own test attempts"
  ON public.test_attempts FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

-- Prevent direct client-side score manipulation: inserts/updates come via trusted backend.
DROP POLICY IF EXISTS "Users can view own test answers" ON public.test_answers;
CREATE POLICY "Users can view own test answers"
  ON public.test_answers FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.test_attempts a
      WHERE a.id = test_answers.attempt_id
        AND (a.user_id = auth.uid() OR public.is_admin())
    )
  );

-- =============================================================================
-- PRACTICE_ATTEMPTS (students read/delete own; scoring writes go through backend)
-- =============================================================================

DROP POLICY IF EXISTS "Users can view own practice attempts" ON public.practice_attempts;
CREATE POLICY "Users can view own practice attempts"
  ON public.practice_attempts FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Users can delete own practice attempts" ON public.practice_attempts;
CREATE POLICY "Users can delete own practice attempts"
  ON public.practice_attempts FOR DELETE
  USING (auth.uid() = user_id);

-- =============================================================================
-- INTERVIEW_QUESTIONS (public read, admin write)
-- =============================================================================

DROP POLICY IF EXISTS "Anyone can read interview questions" ON public.interview_questions;
CREATE POLICY "Anyone can read interview questions"
  ON public.interview_questions FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "Admins can insert interview questions" ON public.interview_questions;
CREATE POLICY "Admins can insert interview questions"
  ON public.interview_questions FOR INSERT
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update interview questions" ON public.interview_questions;
CREATE POLICY "Admins can update interview questions"
  ON public.interview_questions FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete interview questions" ON public.interview_questions;
CREATE POLICY "Admins can delete interview questions"
  ON public.interview_questions FOR DELETE
  USING (public.is_admin());

-- =============================================================================
-- BOOKMARKS (students manage own)
-- =============================================================================

DROP POLICY IF EXISTS "Users can manage own bookmarks" ON public.bookmarks;
CREATE POLICY "Users can manage own bookmarks"
  ON public.bookmarks FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- =============================================================================
-- RESUMES (students manage own strictly)
-- =============================================================================

DROP POLICY IF EXISTS "Users can manage own resumes" ON public.resumes;
CREATE POLICY "Users can manage own resumes"
  ON public.resumes FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- =============================================================================
-- ACTIVITY_LOGS & AI_USAGE_LOGS (students read own)
-- =============================================================================

DROP POLICY IF EXISTS "Users can view own activity logs" ON public.activity_logs;
CREATE POLICY "Users can view own activity logs"
  ON public.activity_logs FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Users can view own ai usage logs" ON public.ai_usage_logs;
CREATE POLICY "Users can view own ai usage logs"
  ON public.ai_usage_logs FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

-- =============================================================================
-- CONTACT_MESSAGES (public submit, admin read)
-- =============================================================================

DROP POLICY IF EXISTS "Anyone can submit contact message" ON public.contact_messages;
CREATE POLICY "Anyone can submit contact message"
  ON public.contact_messages FOR INSERT
  WITH CHECK (TRUE);

DROP POLICY IF EXISTS "Admins can read contact messages" ON public.contact_messages;
CREATE POLICY "Admins can read contact messages"
  ON public.contact_messages FOR SELECT
  USING (public.is_admin());


-- PrepMate Realistic Seed Data
-- Note: All practice & interview questions below are original illustrative examples
-- for campus placement preparation (is_illustrative = TRUE). They are NOT claimed
-- to be official past-year company examination questions.
-- Idempotent: safe to re-run without creating duplicates.

-- =============================================================================
-- 1. COMPANIES
-- =============================================================================

INSERT INTO public.companies (slug, name, full_name, headquarters, founded, description, selection_process, roles, skills, focus_topics)
VALUES
  (
    'tcs',
    'TCS',
    'Tata Consultancy Services',
    'Mumbai, India',
    1968,
    'One of India''s largest IT services companies, known for hiring fresh graduates in large numbers through the TCS National Qualifier Test (NQT).',
    '[{"name":"National Qualifier Test","detail":"Numerical, verbal and reasoning ability, with advanced and coding sections."},{"name":"Technical interview","detail":"Your projects, one programming language, OOP and DBMS."},{"name":"HR interview","detail":"Motivation, flexibility on location and communication."}]'::JSONB,
    '["Ninja","Digital","Prime"]'::JSONB,
    '["Aptitude","Programming basics","SQL","Communication"]'::JSONB,
    '["Percentages","Number series","SQL","OOP"]'::JSONB
  ),
  (
    'infosys',
    'Infosys',
    'Infosys Limited',
    'Bengaluru, India',
    1981,
    'A global consulting and IT services company with a large training campus in Mysuru for new graduates.',
    '[{"name":"Online assessment","detail":"Reasoning, mathematical ability, verbal ability and pseudocode."},{"name":"Technical interview","detail":"Problem solving, projects and core computer science."},{"name":"HR interview","detail":"Communication, teamwork and career goals."}]'::JSONB,
    '["System Engineer","Digital Specialist Engineer","Specialist Programmer"]'::JSONB,
    '["Logical reasoning","Pseudocode","Data structures","English"]'::JSONB,
    '["Syllogisms","Permutations","Data structures","Algorithms"]'::JSONB
  ),
  (
    'wipro',
    'Wipro',
    'Wipro Limited',
    'Bengaluru, India',
    1945,
    'An IT services and consulting company that recruits engineering graduates through national-level campus drives.',
    '[{"name":"Online assessment","detail":"Aptitude, written communication and a coding section."},{"name":"Technical discussion","detail":"Coding answers, projects and core subjects."},{"name":"HR discussion","detail":"Background, relocation and expectations."}]'::JSONB,
    '["Project Engineer","Turbo"]'::JSONB,
    '["Aptitude","Written English","Coding","Core subjects"]'::JSONB,
    '["Speed and distance","Grammar","DBMS","OOP"]'::JSONB
  ),
  (
    'accenture',
    'Accenture',
    'Accenture plc',
    'Dublin, Ireland',
    1989,
    'A global professional services company with a large technology workforce in India and a focus on client-facing roles.',
    '[{"name":"Cognitive and technical assessment","detail":"Reasoning, verbal ability, pseudocode, networking and cloud basics."},{"name":"Coding and communication","detail":"A coding assessment and a separate communication assessment."},{"name":"Interview","detail":"Projects, behaviour and communication in one conversation."}]'::JSONB,
    '["Associate Software Engineer","Advanced Associate Software Engineer"]'::JSONB,
    '["Critical reasoning","Cloud basics","Coding","Spoken English"]'::JSONB,
    '["Profit and loss","Directions","Computer networks","Web"]'::JSONB
  ),
  (
    'cognizant',
    'Cognizant',
    'Cognizant Technology Solutions',
    'Teaneck, New Jersey, USA',
    1994,
    'A technology services company with major delivery centres in India, hiring graduates through its GenC programmes.',
    '[{"name":"Communication and aptitude","detail":"English communication with quantitative and logical ability."},{"name":"Technical assessment","detail":"Programming, SQL and web basics, depending on the role."},{"name":"Interview","detail":"Technical and HR questions, usually in one sitting."}]'::JSONB,
    '["GenC","GenC Elevate","GenC Next"]'::JSONB,
    '["Aptitude","Java or Python","SQL","Problem solving"]'::JSONB,
    '["Interest","Blood relations","SQL","Python"]'::JSONB
  )
ON CONFLICT (slug) DO NOTHING;

-- =============================================================================
-- 2. QUESTIONS (Illustrative Aptitude + Technical MCQs)
-- =============================================================================

INSERT INTO public.questions (slug, category, topic, difficulty, question_text, options, correct_answer, explanation, company_slugs, data_table, marks, is_illustrative)
VALUES
  -- Quantitative Aptitude
  ('quant-01', 'quantitative', 'Percentages', 'easy', 'A shirt marked at â‚¹1,200 is sold at a 15% discount. What is the selling price?', '["â‚¹1,000","â‚¹1,020","â‚¹1,050","â‚¹1,080"]'::JSONB, 1, '15% of 1,200 is 180. Selling price = 1,200 âˆ’ 180 = â‚¹1,020.', '["tcs","wipro","cognizant"]'::JSONB, NULL, 1, TRUE),
  ('quant-02', 'quantitative', 'Time and Work', 'medium', 'A can finish a job in 12 days and B can finish it in 18 days. Working together, how many days will they take?', '["6","7.5","7.2","9"]'::JSONB, 2, 'Together they complete 1/12 + 1/18 = 5/36 of the job each day. Time = 36/5 = 7.2 days.', '["tcs","infosys","accenture"]'::JSONB, NULL, 1, TRUE),
  ('quant-03', 'quantitative', 'Speed and Distance', 'medium', 'A 180 m long train running at 54 km/h crosses a 270 m long platform. How long does it take?', '["24 seconds","27 seconds","36 seconds","30 seconds"]'::JSONB, 3, '54 km/h = 54 Ã— 5/18 = 15 m/s. Total distance = 180 + 270 = 450 m. Time = 450/15 = 30 seconds.', '["tcs","wipro"]'::JSONB, NULL, 1, TRUE),
  ('quant-04', 'quantitative', 'Profit and Loss', 'medium', 'A trader marks goods 40% above cost and then gives a 25% discount. What is the profit percentage?', '["5%","10%","15%","20%"]'::JSONB, 0, 'Let cost = 100. Marked price = 140. Selling price = 140 Ã— 0.75 = 105, which is a 5% profit.', '["infosys","cognizant","accenture"]'::JSONB, NULL, 1, TRUE),
  ('quant-05', 'quantitative', 'Probability', 'medium', 'Two fair dice are rolled together. What is the probability that the sum is 9?', '["1/12","1/9","5/36","1/6"]'::JSONB, 1, 'Pairs (3,6), (4,5), (5,4) and (6,3) give a sum of 9. That is 4 of 36 outcomes = 1/9.', '["infosys","accenture"]'::JSONB, NULL, 1, TRUE),
  ('quant-06', 'quantitative', 'Simple and Compound Interest', 'medium', 'What is the difference between compound and simple interest on â‚¹8,000 for 2 years at 5% a year, compounded annually?', '["â‚¹16","â‚¹25","â‚¹40","â‚¹20"]'::JSONB, 3, 'For two years the difference is P(r/100)Â² = 8,000 Ã— (0.05)Â² = 8,000 Ã— 0.0025 = â‚¹20.', '["tcs","cognizant"]'::JSONB, NULL, 1, TRUE),
  ('quant-07', 'quantitative', 'Averages', 'easy', 'The average of five numbers is 26. When one number is removed, the average of the rest is 24. Which number was removed?', '["30","32","34","36"]'::JSONB, 2, 'Total of five = 130. Total of remaining four = 96. Removed number = 130 âˆ’ 96 = 34.', '["wipro","accenture"]'::JSONB, NULL, 1, TRUE),
  ('quant-08', 'quantitative', 'Permutations and Combinations', 'hard', 'In how many different ways can the letters of the word LEVEL be arranged?', '["30","20","60","120"]'::JSONB, 0, '5 letters with L repeated twice and E repeated twice: 5! / (2! Ã— 2!) = 120 / 4 = 30.', '["tcs","infosys"]'::JSONB, NULL, 1, TRUE),
  ('quant-09', 'quantitative', 'Mixtures', 'hard', 'A 60-litre mixture has milk and water in the ratio 2 : 1. How much water must be added to make the ratio 1 : 2?', '["20 litres","40 litres","60 litres","80 litres"]'::JSONB, 2, 'The mixture has 40 L milk and 20 L water. For ratio 1 : 2, water must be 80 L, so add 60 litres.', '["infosys","wipro","cognizant"]'::JSONB, NULL, 1, TRUE),
  ('quant-10', 'quantitative', 'Number Systems', 'easy', 'What is the remainder when 3^4 is divided by 5?', '["0","1","2","4"]'::JSONB, 1, '3^4 = 81. When 81 is divided by 5, the quotient is 16 and the remainder is 1.', '["tcs","infosys","wipro"]'::JSONB, NULL, 1, TRUE),

  -- Logical Reasoning
  ('logic-01', 'logical', 'Number Series', 'easy', 'Find the next number in the series: 2, 6, 12, 20, 30, ?', '["36","40","42","44"]'::JSONB, 2, 'Differences are 4, 6, 8, 10; the next difference is 12. 30 + 12 = 42.', '["tcs","accenture","cognizant"]'::JSONB, NULL, 1, TRUE),
  ('logic-02', 'logical', 'Coding and Decoding', 'easy', 'If CODE is written as DPEF, how is TEST written in the same code?', '["UFTU","UFSU","SDRS","UETU"]'::JSONB, 0, 'Each letter shifts one place forward: Tâ†’U, Eâ†’F, Sâ†’T, Tâ†’U = UFTU.', '["infosys","wipro"]'::JSONB, NULL, 1, TRUE),
  ('logic-03', 'logical', 'Blood Relations', 'medium', 'Pointing to a photograph, Ravi says, "She is the daughter of my father''s father''s only son." How is she related to Ravi?', '["Mother","Cousin","Aunt","Sister"]'::JSONB, 3, 'Ravi''s father''s father is his grandfather, whose only son is Ravi''s father. His daughter is Ravi''s sister.', '["tcs","infosys","cognizant"]'::JSONB, NULL, 1, TRUE),
  ('logic-04', 'logical', 'Directions', 'medium', 'Priya walks 10 m north, turns right and walks 6 m, then turns right again and walks 18 m. How far is she from the start?', '["8 m","10 m","12 m","14 m"]'::JSONB, 1, 'She ends 6 m east and 18 âˆ’ 10 = 8 m south. Distance = âˆš(6Â² + 8Â²) = 10 m.', '["wipro","accenture"]'::JSONB, NULL, 1, TRUE),
  ('logic-05', 'logical', 'Syllogisms', 'medium', E'Statements: All laptops are devices. Some devices are expensive.\nConclusions: I. Some laptops are expensive. II. Some devices are laptops.', '["Only I follows","Only II follows","Both follow","Neither follows"]'::JSONB, 1, 'Expensive devices need not include laptops, so I does not follow. All laptops are devices implies some devices are laptops, so II follows.', '["tcs","infosys","accenture"]'::JSONB, NULL, 1, TRUE),
  ('logic-06', 'logical', 'Seating Arrangements', 'hard', 'A, B, C, D and E sit in a row facing north. C is in the middle, A is immediately to the left of C, E is at the right end and B is not next to A. Who sits at the left end?', '["A","B","D","E"]'::JSONB, 2, 'C=3, A=2, E=5. Seats 1 and 4 are left for B and D. B cannot sit next to A (seat 1), so D sits at seat 1.', '["infosys","cognizant"]'::JSONB, NULL, 1, TRUE),
  ('logic-07', 'logical', 'Clocks', 'hard', 'What is the smaller angle between the hands of a clock at 3:40?', '["120Â°","130Â°","140Â°","150Â°"]'::JSONB, 1, 'Hour hand = 3Ã—30 + 40Ã—0.5 = 110Â°. Minute hand = 40Ã—6 = 240Â°. Difference = 130Â°.', '["tcs","wipro"]'::JSONB, NULL, 1, TRUE),
  ('logic-08', 'logical', 'Odd One Out', 'easy', 'Which number does not belong in this group: 27, 64, 100, 125?', '["27","64","125","100"]'::JSONB, 3, '27 (3Â³), 64 (4Â³) and 125 (5Â³) are perfect cubes; 100 is not.', '["accenture","cognizant"]'::JSONB, NULL, 1, TRUE),
  ('logic-09', 'logical', 'Puzzles', 'medium', 'If 5 machines take 5 minutes to make 5 widgets, how long would 100 machines take to make 100 widgets?', '["100 minutes","20 minutes","5 minutes","1 minute"]'::JSONB, 2, 'Each machine makes 1 widget in 5 minutes. Working simultaneously, 100 machines make 100 widgets in 5 minutes.', '["infosys","accenture"]'::JSONB, NULL, 1, TRUE),

  -- Verbal Ability
  ('verbal-01', 'verbal', 'Synonyms', 'easy', 'Choose the word closest in meaning to METICULOUS.', '["Careless","Hasty","Thorough","Ordinary"]'::JSONB, 2, 'Meticulous means very careful about detail, closest to "thorough".', '["wipro","cognizant"]'::JSONB, NULL, 1, TRUE),
  ('verbal-02', 'verbal', 'Antonyms', 'easy', 'Choose the word opposite in meaning to SCARCE.', '["Abundant","Rare","Limited","Meagre"]'::JSONB, 0, 'Scarce means in short supply; its opposite is "abundant".', '["tcs","accenture"]'::JSONB, NULL, 1, TRUE),
  ('verbal-03', 'verbal', 'Sentence Correction', 'medium', 'Which part has an error? "Each of the candidates (1) / have submitted (2) / the application form (3) / on time (4)."', '["Part 1","Part 2","Part 3","Part 4"]'::JSONB, 1, '"Each" is singular, so the verb should be "has submitted".', '["infosys","wipro","accenture"]'::JSONB, NULL, 1, TRUE),
  ('verbal-04', 'verbal', 'Prepositions', 'easy', 'Fill in the blank: She has been working here ____ 2021.', '["for","from","by","since"]'::JSONB, 3, '"Since" is used with a point in time (2021); "for" is used with a duration.', '["tcs","cognizant"]'::JSONB, NULL, 1, TRUE),
  ('verbal-05', 'verbal', 'Idioms', 'medium', 'What does the idiom "to burn the midnight oil" mean?', '["To waste resources","To work late into the night","To cause trouble","To celebrate"]'::JSONB, 1, 'It means to study or work late into the night.', '["infosys","accenture"]'::JSONB, NULL, 1, TRUE),
  ('verbal-06', 'verbal', 'Sentence Ordering', 'hard', E'Arrange the sentences.\nP: As a result, many students now start early.\nQ: Campus placements have become more competitive.\nR: They practise aptitude and coding from their second year.\nS: Recruiters test several skills in a single day.', '["Q, S, P, R","P, Q, R, S","S, R, Q, P","R, P, Q, S"]'::JSONB, 0, 'Q introduces the topic, S supports it, P gives the consequence, and "They" in R refers to students in P.', '["infosys","cognizant"]'::JSONB, NULL, 1, TRUE),
  ('verbal-07', 'verbal', 'Grammar', 'hard', 'Which sentence is grammatically correct?', '["If I was you, I will accept the offer.","If I am you, I would accept the offer.","If I were you, I would accept the offer.","If I were you, I will accepted the offer."]'::JSONB, 2, 'An imaginary condition uses the subjunctive "were" with "would".', '["tcs","wipro"]'::JSONB, NULL, 1, TRUE),
  ('verbal-08', 'verbal', 'One-word Substitution', 'medium', 'Choose one word for a person who can use both hands equally well.', '["Ambiguous","Versatile","Dexterous","Ambidextrous"]'::JSONB, 3, '"Ambidextrous" means equally skilful with both hands.', '["wipro","accenture"]'::JSONB, NULL, 1, TRUE),
  ('verbal-09', 'verbal', 'Reading Comprehension', 'medium', E'Passage: "Regular short breaks during study sessions reduce fatigue and improve long-term recall. Students who review notes for ten minutes before sleep also retain concepts better than those who study continuously for hours without pausing."\nWhat is the main idea of the passage?', '["Studying longer always produces better grades","Short breaks and brief review improve retention","Sleep reduces memory retention","Notes should only be written at night"]'::JSONB, 1, 'The passage emphasizes that short breaks and a brief pre-sleep review aid recall more than uninterrupted marathon study.', '["tcs","infosys","cognizant"]'::JSONB, NULL, 1, TRUE),

  -- Data Interpretation
  ('di-01', 'data-interpretation', 'Tables', 'easy', 'Which department has the highest placement percentage?', '["CSE","ECE","MECH","IT"]'::JSONB, 3, 'CSE = 96/120 = 80%, ECE = 70/100 = 70%, MECH = 44/80 = 55%, IT = 51/60 = 85%. IT is highest.', '["tcs","accenture"]'::JSONB, '{"caption":"Students eligible and placed, by department","columns":["Department","Eligible","Placed"],"rows":[["CSE",120,96],["ECE",100,70],["MECH",80,44],["IT",60,51]]}'::JSONB, 1, TRUE),
  ('di-02', 'data-interpretation', 'Tables', 'medium', 'What percentage of all eligible students were placed?', '["70%","72.5%","75%","77.5%"]'::JSONB, 1, 'Placed = 261, Eligible = 360. 261/360 = 72.5%.', '["infosys","cognizant"]'::JSONB, '{"caption":"Students eligible and placed, by department","columns":["Department","Eligible","Placed"],"rows":[["CSE",120,96],["ECE",100,70],["MECH",80,44],["IT",60,51]]}'::JSONB, 1, TRUE),
  ('di-03', 'data-interpretation', 'Bar Charts', 'medium', 'What is the ratio of unplaced students in CSE to unplaced students in ECE?', '["4 : 5","5 : 4","3 : 4","2 : 3"]'::JSONB, 0, 'Unplaced CSE = 24, unplaced ECE = 30. 24 : 30 = 4 : 5.', '["wipro","tcs"]'::JSONB, '{"caption":"Students eligible and placed, by department","columns":["Department","Eligible","Placed"],"rows":[["CSE",120,96],["ECE",100,70],["MECH",80,44],["IT",60,51]]}'::JSONB, 1, TRUE),
  ('di-04', 'data-interpretation', 'Tables', 'hard', 'How many more MECH students must be placed for the department to reach 70%?', '["8","10","12","14"]'::JSONB, 2, '70% of 80 is 56. Placed = 44, so 56 âˆ’ 44 = 12 more needed.', '["infosys","accenture"]'::JSONB, '{"caption":"Students eligible and placed, by department","columns":["Department","Eligible","Placed"],"rows":[["CSE",120,96],["ECE",100,70],["MECH",80,44],["IT",60,51]]}'::JSONB, 1, TRUE),
  ('di-05', 'data-interpretation', 'Line Graphs', 'easy', 'Over the full year, by how much did sales of Product A exceed sales of Product B?', '["â‚¹35 lakh","â‚¹39 lakh","â‚¹41 lakh","â‚¹45 lakh"]'::JSONB, 1, 'Product A = 195, Product B = 156. Difference = â‚¹39 lakh.', '["tcs","wipro","cognizant"]'::JSONB, '{"caption":"Quarterly sales of two products, in â‚¹ lakh","columns":["Product","Q1","Q2","Q3","Q4"],"rows":[["Product A",40,50,45,60],["Product B",30,36,48,42]]}'::JSONB, 1, TRUE),
  ('di-06', 'data-interpretation', 'Line Graphs', 'medium', 'By what percentage did sales of Product A rise from Q3 to Q4?', '["25%","30%","40%","33.3%"]'::JSONB, 3, 'Increase = 60 âˆ’ 45 = 15. Percentage = 15/45 = 33.3%.', '["infosys","accenture"]'::JSONB, '{"caption":"Quarterly sales of two products, in â‚¹ lakh","columns":["Product","Q1","Q2","Q3","Q4"],"rows":[["Product A",40,50,45,60],["Product B",30,36,48,42]]}'::JSONB, 1, TRUE),
  ('di-07', 'data-interpretation', 'Pie Charts', 'hard', 'In Q3, what share of the combined sales came from Product B, to the nearest percent?', '["52%","48%","50%","54%"]'::JSONB, 0, 'Combined Q3 = 45 + 48 = 93. Product B share = 48/93 = 51.6% â‰ˆ 52%.', '["tcs","cognizant"]'::JSONB, '{"caption":"Quarterly sales of two products, in â‚¹ lakh","columns":["Product","Q1","Q2","Q3","Q4"],"rows":[["Product A",40,50,45,60],["Product B",30,36,48,42]]}'::JSONB, 1, TRUE),

  -- Technical MCQs
  ('tech-01', 'technical', 'Data Structures', 'easy', 'Which data structure follows last in, first out order?', '["Queue","Stack","Linked list","Graph"]'::JSONB, 1, 'A stack removes the most recently added item first (LIFO).', '["tcs","wipro","cognizant"]'::JSONB, NULL, 1, TRUE),
  ('tech-02', 'technical', 'Algorithms', 'easy', 'What is the worst-case time complexity of binary search on a sorted array of n items?', '["O(1)","O(n)","O(log n)","O(n log n)"]'::JSONB, 2, 'Each comparison halves the remaining search space: O(log n).', '["infosys","accenture"]'::JSONB, NULL, 1, TRUE),
  ('tech-03', 'technical', 'SQL', 'medium', 'Which SQL command removes every row from a table, keeps its structure and does not accept a WHERE clause?', '["DELETE","DROP","REMOVE","TRUNCATE"]'::JSONB, 3, 'TRUNCATE removes all rows while preserving the table definition and does not accept WHERE.', '["tcs","infosys","cognizant"]'::JSONB, NULL, 1, TRUE),
  ('tech-04', 'technical', 'OOP', 'easy', 'Two methods in one Java class share a name but take different parameters. What is this called?', '["Method overloading","Method overriding","Encapsulation","Abstraction"]'::JSONB, 0, 'Overloading reuses a method name with different parameter lists inside the same class.', '["wipro","accenture"]'::JSONB, NULL, 1, TRUE),
  ('tech-05', 'technical', 'Operating Systems', 'medium', 'Which of these is NOT a necessary condition for deadlock?', '["Mutual exclusion","Hold and wait","Preemption","Circular wait"]'::JSONB, 2, 'Deadlock requires NO preemption. Allowing preemption helps break or prevent deadlock.', '["infosys","cognizant"]'::JSONB, NULL, 1, TRUE),
  ('tech-06', 'technical', 'Computer Networks', 'easy', 'At which OSI layer does the Internet Protocol (IP) work?', '["Transport","Network","Data link","Session"]'::JSONB, 1, 'IP performs logical addressing and routing at the Network layer (Layer 3).', '["tcs","accenture"]'::JSONB, NULL, 1, TRUE),
  ('tech-07', 'technical', 'DBMS', 'medium', 'A table in 1NF is moved to second normal form. Which kind of dependency is removed?', '["Partial dependency","Transitive dependency","Multivalued dependency","Join dependency"]'::JSONB, 0, '2NF eliminates partial dependencies on a composite primary key.', '["tcs","infosys","wipro"]'::JSONB, NULL, 1, TRUE),
  ('tech-08', 'technical', 'Algorithms', 'medium', 'What is the worst-case time complexity of quicksort?', '["O(n)","O(n log n)","O(log n)","O(nÂ²)"]'::JSONB, 3, 'Consistently unbalanced pivots produce O(nÂ²) worst-case time.', '["infosys","accenture","cognizant"]'::JSONB, NULL, 1, TRUE),
  ('tech-09', 'technical', 'Web', 'medium', 'Which HTTP status code means the request needs valid authentication?', '["400","401","403","404"]'::JSONB, 1, '401 Unauthorized indicates missing or invalid authentication credentials.', '["wipro","accenture"]'::JSONB, NULL, 1, TRUE),
  ('tech-10', 'technical', 'Python', 'easy', E'What does this Python statement print?\nprint(len({1, 2, 2, 3}))', '["2","4","3","It raises an error"]'::JSONB, 2, 'Sets keep unique values only: {1, 2, 3} has length 3.', '["tcs","cognizant","wipro"]'::JSONB, NULL, 1, TRUE),
  ('tech-11', 'technical', 'Data Structures', 'medium', 'Which traversal of a binary search tree visits the keys in ascending order?', '["Inorder","Preorder","Postorder","Level order"]'::JSONB, 0, 'Inorder visits left subtree, node, then right subtree, yielding sorted order in a BST.', '["infosys","accenture"]'::JSONB, NULL, 1, TRUE),
  ('tech-12', 'technical', 'DBMS', 'easy', 'Which statement about a primary key is true?', '["It may contain NULL values","It may contain duplicates","A table may have several of them","It is unique and never NULL"]'::JSONB, 3, 'A primary key uniquely identifies each row and can never be NULL.', '["tcs","wipro","cognizant"]'::JSONB, NULL, 1, TRUE)
ON CONFLICT (slug) DO NOTHING;

-- Backfill company_id on questions where a single primary company isn't already linked
UPDATE public.questions q
SET company_id = c.id
FROM public.companies c
WHERE q.company_id IS NULL
  AND jsonb_array_length(q.company_slugs) > 0
  AND c.slug = q.company_slugs ->> 0;

-- =============================================================================
-- 3. MOCK TESTS & TEST_QUESTIONS
-- =============================================================================

INSERT INTO public.tests (slug, title, category, company_id, difficulty, duration_minutes, negative_marks, description, is_active)
VALUES
  ('aptitude-sprint', 'Aptitude sprint', 'aptitude', NULL, 'medium', 12, 0, 'Ten mixed questions to check your speed across all four aptitude areas.', TRUE),
  ('quant-reasoning-challenge', 'Quant and reasoning challenge', 'aptitude', NULL, 'hard', 15, 0.25, 'Harder quantitative and logical questions with 0.25 negative marking per wrong answer.', TRUE),
  ('cs-fundamentals', 'Computer science fundamentals', 'technical', NULL, 'medium', 12, 0, 'Data structures, databases, operating systems, networks and programming basics.', TRUE),
  ('full-placement-mock', 'Full placement mock', 'full-length', NULL, 'medium', 25, 0, 'Twenty questions covering aptitude, verbal ability and technical topics in one sitting.', TRUE),
  ('tcs-mock', 'TCS practice mock', 'company', (SELECT id FROM public.companies WHERE slug = 'tcs'), 'medium', 12, 0, 'Illustrative numerical, verbal, reasoning and technical questions aligned with TCS focus topics.', TRUE),
  ('infosys-mock', 'Infosys practice mock', 'company', (SELECT id FROM public.companies WHERE slug = 'infosys'), 'hard', 12, 0, 'Illustrative reasoning-heavy practice with mathematical ability and data structures.', TRUE),
  ('wipro-mock', 'Wipro practice mock', 'company', (SELECT id FROM public.companies WHERE slug = 'wipro'), 'medium', 12, 0, 'Illustrative set of aptitude, written English and core subject questions.', TRUE),
  ('accenture-mock', 'Accenture practice mock', 'company', (SELECT id FROM public.companies WHERE slug = 'accenture'), 'medium', 12, 0, 'Illustrative critical reasoning, verbal ability, networking and web basics.', TRUE),
  ('cognizant-mock', 'Cognizant practice mock', 'company', (SELECT id FROM public.companies WHERE slug = 'cognizant'), 'medium', 12, 0, 'Illustrative aptitude, SQL, Python and problem-solving questions for GenC preparation.', TRUE)
ON CONFLICT (slug) DO NOTHING;

-- Helper block to map test_questions cleanly by slug and recompute totals
DO $$
DECLARE
  mapping JSONB := '[
    {"test":"aptitude-sprint","questions":["quant-01","quant-02","quant-05","logic-01","logic-04","logic-05","verbal-03","verbal-05","di-01","di-03"]},
    {"test":"quant-reasoning-challenge","questions":["quant-06","quant-08","quant-09","logic-06","logic-07","logic-03","di-04","di-07"]},
    {"test":"cs-fundamentals","questions":["tech-01","tech-02","tech-03","tech-04","tech-05","tech-06","tech-07","tech-08","tech-09","tech-10","tech-11","tech-12"]},
    {"test":"full-placement-mock","questions":["quant-02","quant-03","quant-04","quant-07","logic-02","logic-03","logic-05","logic-08","verbal-01","verbal-04","verbal-06","verbal-08","di-02","di-05","di-06","tech-02","tech-03","tech-05","tech-09","tech-11"]},
    {"test":"tcs-mock","questions":["quant-01","quant-03","quant-06","logic-01","logic-07","verbal-02","verbal-04","di-01","tech-03","tech-12"]},
    {"test":"infosys-mock","questions":["quant-08","quant-09","logic-03","logic-05","logic-06","verbal-03","verbal-06","di-06","tech-08","tech-11"]},
    {"test":"wipro-mock","questions":["quant-03","quant-07","logic-02","logic-04","verbal-01","verbal-07","verbal-08","di-05","tech-04","tech-07"]},
    {"test":"accenture-mock","questions":["quant-04","quant-05","logic-04","logic-08","verbal-02","verbal-05","di-04","tech-02","tech-06","tech-09"]},
    {"test":"cognizant-mock","questions":["quant-04","quant-06","logic-03","logic-08","verbal-04","verbal-06","di-02","tech-01","tech-03","tech-10"]}
  ]'::JSONB;
  item JSONB;
  v_test_id UUID;
  v_q_slug TEXT;
  v_q_id UUID;
  v_q_marks NUMERIC(6,2);
  v_order INTEGER;
BEGIN
  FOR item IN SELECT * FROM jsonb_array_elements(mapping) LOOP
    SELECT id INTO v_test_id FROM public.tests WHERE slug = item ->> 'test';
    IF v_test_id IS NULL THEN CONTINUE; END IF;

    v_order := 0;
    FOR v_q_slug IN SELECT jsonb_array_elements_text(item -> 'questions') LOOP
      SELECT id, marks INTO v_q_id, v_q_marks FROM public.questions WHERE slug = v_q_slug;
      IF v_q_id IS NOT NULL THEN
        INSERT INTO public.test_questions (test_id, question_id, question_order, marks)
        VALUES (v_test_id, v_q_id, v_order, v_q_marks)
        ON CONFLICT (test_id, question_id) DO NOTHING;
        v_order := v_order + 1;
      END IF;
    END LOOP;

    UPDATE public.tests t
    SET
      total_questions = sub.cnt,
      total_marks = sub.marks_sum
    FROM (
      SELECT COUNT(*)::INTEGER AS cnt, COALESCE(SUM(marks), 0)::NUMERIC(8,2) AS marks_sum
      FROM public.test_questions
      WHERE test_id = v_test_id
    ) sub
    WHERE t.id = v_test_id;
  END LOOP;
END;
$$;

-- =============================================================================
-- 4. INTERVIEW QUESTIONS
-- =============================================================================

INSERT INTO public.interview_questions (slug, category, topic, difficulty, question, sample_answer, code_snippet, tips, company_slugs, is_illustrative)
VALUES
  -- Technical
  ('int-t01', 'technical', 'OOP', 'easy', 'What are the four pillars of object-oriented programming?', 'Encapsulation keeps data and the methods that change it together. Abstraction shows only what a caller needs. Inheritance lets a class reuse another class. Polymorphism lets one call behave differently for different types.', NULL, '["Give one short example for each pillar.","A bank account is a good single example that covers all four."]'::JSONB, '["tcs","wipro","cognizant"]'::JSONB, TRUE),
  ('int-t02', 'technical', 'Java', 'medium', 'What is the difference between an abstract class and an interface in Java?', 'An abstract class can hold instance fields, constructors and both abstract and concrete methods, and a class can extend only one. An interface defines a contract, and a class can implement many. Since Java 8, interfaces can also have default and static methods.', NULL, '["Say when you would choose each: shared state suggests an abstract class, shared behaviour an interface."]'::JSONB, '["infosys","accenture"]'::JSONB, TRUE),
  ('int-t03', 'technical', 'DBMS', 'medium', 'Explain the ACID properties of a transaction.', 'Atomicity means all steps succeed or none do. Consistency means the database moves from one valid state to another. Isolation means concurrent transactions do not see each other''s unfinished work. Durability means committed changes survive a crash.', NULL, '["Use a money transfer between two accounts to explain all four."]'::JSONB, '["tcs","infosys","cognizant"]'::JSONB, TRUE),
  ('int-t04', 'technical', 'SQL', 'easy', 'What is the difference between an INNER JOIN and a LEFT JOIN?', 'An INNER JOIN returns only rows that match in both tables. A LEFT JOIN returns every row from the left table, with NULL in the right table''s columns where there is no match.', NULL, '["Sketch two small tables if the interviewer gives you paper."]'::JSONB, '["tcs","wipro","accenture"]'::JSONB, TRUE),
  ('int-t05', 'technical', 'Operating Systems', 'medium', 'What is the difference between a process and a thread?', 'A process is a running program with its own memory space. A thread is a unit of execution inside a process. Threads of one process share memory, so they are cheaper to create and switch between, but they need synchronisation to avoid race conditions.', NULL, '["Mention that one crashed process usually does not bring down another."]'::JSONB, '["infosys","cognizant"]'::JSONB, TRUE),
  ('int-t06', 'technical', 'Operating Systems', 'hard', 'What is virtual memory and what happens on a page fault?', 'Virtual memory gives each process its own address space, which the operating system maps to physical memory in pages. When a process touches a page that is not in RAM, a page fault occurs. The system loads the page from disk, evicting another if needed, updates the page table and restarts the instruction.', NULL, '["Link it to thrashing if you are asked a follow-up."]'::JSONB, '["accenture"]'::JSONB, TRUE),
  ('int-t07', 'technical', 'Computer Networks', 'easy', 'How do TCP and UDP differ?', 'TCP sets up a connection and guarantees ordered, reliable delivery, which suits web pages and email. UDP sends datagrams without a connection or delivery guarantee, so it has less overhead and suits live video, games and DNS lookups.', NULL, '["Name the TCP three-way handshake: SYN, SYN-ACK, ACK."]'::JSONB, '["tcs","wipro"]'::JSONB, TRUE),
  ('int-t08', 'technical', 'Computer Networks', 'hard', 'What happens when you type a web address into a browser and press Enter?', 'The browser finds the server''s IP address through DNS, opens a TCP connection and, for HTTPS, completes a TLS handshake. It sends an HTTP request, receives the response, then parses the HTML, requests the linked CSS, scripts and images, and renders the page.', NULL, '["Keep to the order: DNS, TCP, TLS, HTTP, render."]'::JSONB, '["infosys","accenture"]'::JSONB, TRUE),
  ('int-t09', 'technical', 'Data Structures', 'medium', 'When would you use a hash table instead of a balanced search tree?', 'Use a hash table when you mainly need fast lookup by exact key, as it gives O(1) on average. Use a balanced tree when you need sorted order, range queries or a guaranteed O(log n) worst case.', NULL, '["Mention collisions and how they affect the worst case."]'::JSONB, '["infosys","cognizant"]'::JSONB, TRUE),
  ('int-t10', 'technical', 'C', 'easy', 'What is the difference between malloc() and calloc() in C?', 'malloc() allocates a single block of uninitialized memory of the specified byte size. calloc() allocates memory for an array of elements and initializes all bits to zero.', NULL, '["Always check for NULL after allocation and free memory when done."]'::JSONB, '["tcs","wipro"]'::JSONB, TRUE),
  ('int-t11', 'technical', 'C++', 'medium', 'What is a virtual function in C++ and why is it used?', 'A virtual function is a member function in a base class declared with the virtual keyword that can be overridden in derived classes. It enables runtime polymorphism via a vtable lookup.', NULL, '["Also mention making base-class destructors virtual when deleting through base pointers."]'::JSONB, '["infosys","wipro"]'::JSONB, TRUE),
  ('int-t12', 'technical', 'Python', 'easy', 'What is the difference between a list and a tuple in Python?', 'Lists are mutable sequences defined with square brackets, suitable for collections that change. Tuples are immutable sequences defined with parentheses, often faster and usable as dictionary keys when elements are hashable.', NULL, '["Give a practical example such as coordinates (tuple) vs a shopping cart (list)."]'::JSONB, '["tcs","cognizant"]'::JSONB, TRUE),

  -- HR
  ('int-h01', 'hr', 'About you', 'easy', 'Tell me about yourself.', 'Use a present, past and future structure in about a minute. Start with your degree and main interest, add one project or internship with a clear result, and finish with why this role is your next step.', NULL, '["Do not read out your resume.","Practise aloud until it sounds natural, not memorised."]'::JSONB, '["tcs","infosys","wipro","accenture","cognizant"]'::JSONB, TRUE),
  ('int-h02', 'hr', 'Strengths and weaknesses', 'medium', 'What is your biggest weakness?', 'Choose a real weakness that is not essential to the job. Explain what you are doing about it and give one sign that it is improving. For example, you may have found presenting difficult, so you volunteered to lead your project reviews.', NULL, '["Avoid saying I am a perfectionist. Interviewers hear it every day."]'::JSONB, '["tcs","wipro","cognizant"]'::JSONB, TRUE),
  ('int-h03', 'hr', 'Motivation', 'easy', 'Why do you want to join our company?', 'Connect two or three specific facts about the company to what you want to learn or do. Mention a technology area, training programme or type of client work you have read about, and link it to your own experience.', NULL, '["Read the company''s careers page and one recent news item before the interview."]'::JSONB, '["tcs","infosys","accenture"]'::JSONB, TRUE),
  ('int-h04', 'hr', 'Motivation', 'medium', 'Where do you see yourself in five years?', 'Describe growth in skill and responsibility rather than a job title. You could say you want to be strong in one technology area, trusted to own a module and able to guide new joiners.', NULL, '["Keep the goal realistic for the role."]'::JSONB, '["wipro","cognizant","infosys"]'::JSONB, TRUE),
  ('int-h05', 'hr', 'Teamwork', 'medium', 'Tell me about a disagreement in your team and how you handled it.', 'Use the STAR method: situation, task, action, result. Pick a disagreement about work, not personality. Show that you listened, compared the options fairly and helped the team move on.', NULL, '["Spend most of your answer on what you did."]'::JSONB, '["accenture","infosys"]'::JSONB, TRUE),
  ('int-h06', 'hr', 'Work preferences', 'easy', 'Are you willing to relocate or work in shifts?', 'Answer honestly. If you are flexible, say so directly and mention anything that shows it. If you have a limit, state it politely and say what you can offer.', NULL, '["Decide your answer before the interview so you do not hesitate."]'::JSONB, '["tcs","wipro","cognizant"]'::JSONB, TRUE),
  ('int-h07', 'hr', 'Teamwork', 'hard', 'Describe a time you failed at something.', 'Choose a real setback with limited damage. Take responsibility, explain what you learned and describe how you worked differently the next time. The change you made matters more than the failure.', NULL, '["Never blame a teammate or a teacher."]'::JSONB, '["accenture"]'::JSONB, TRUE),
  ('int-h08', 'hr', 'Strengths and weaknesses', 'easy', 'What are your key strengths and why should we hire you?', 'Pick two strengths directly relevant to the roleâ€”such as structured problem solving or reliable collaborationâ€”and back each with a concrete project outcome. Connect them directly to what a graduate engineer does.', NULL, '["Keep it evidence-based rather than generic adjectives."]'::JSONB, '["tcs","infosys","wipro","accenture","cognizant"]'::JSONB, TRUE),

  -- Programming
  ('int-p01', 'programming', 'Strings', 'easy', 'Check whether a string is a palindrome.', 'Compare characters from both ends and move inwards. Stop at the first mismatch. This takes O(n) time and O(1) extra space.', E'def is_palindrome(text):\n    left, right = 0, len(text) - 1\n    while left < right:\n        if text[left] != text[right]:\n            return False\n        left += 1\n        right -= 1\n    return True', '["Ask whether spaces, punctuation and letter case should be ignored."]'::JSONB, '["tcs","wipro","cognizant"]'::JSONB, TRUE),
  ('int-p02', 'programming', 'Arrays', 'easy', 'Find two numbers in an array that add up to a target.', 'Store each value''s index in a dictionary as you go. For each number, check whether target âˆ’ number has been seen. This takes O(n) time and O(n) space.', E'def two_sum(numbers, target):\n    seen = {}\n    for index, value in enumerate(numbers):\n        needed = target - value\n        if needed in seen:\n            return [seen[needed], index]\n        seen[value] = index\n    return []', '["Mention the O(nÂ²) nested loop first, then improve on it."]'::JSONB, '["infosys","accenture"]'::JSONB, TRUE),
  ('int-p03', 'programming', 'Arrays', 'medium', 'Find the maximum sum of a contiguous subarray.', 'Kadane''s algorithm keeps the best sum ending at the current position. At each item, either extend the previous subarray or start a new one. It runs in O(n) time and O(1) space.', E'def max_subarray(numbers):\n    best = current = numbers[0]\n    for value in numbers[1:]:\n        current = max(value, current + value)\n        best = max(best, current)\n    return best', '["Test it with an array of only negative numbers."]'::JSONB, '["infosys","cognizant"]'::JSONB, TRUE),
  ('int-p04', 'programming', 'Linked lists', 'medium', 'Reverse a singly linked list.', 'Walk the list with two pointers. Save the next node, point the current node back to the previous one, then move both forward. It takes O(n) time and O(1) space.', E'def reverse(head):\n    previous = None\n    while head:\n        next_node = head.next\n        head.next = previous\n        previous = head\n        head = next_node\n    return previous', '["Draw three nodes and trace the pointers before you write code."]'::JSONB, '["tcs","infosys","accenture"]'::JSONB, TRUE),
  ('int-p05', 'programming', 'Linked lists', 'medium', 'Detect whether a linked list has a cycle.', 'Move one pointer a node at a time and another two nodes at a time. If they meet, there is a cycle. If the fast pointer reaches the end, there is none. It uses O(1) space.', E'def has_cycle(head):\n    slow = fast = head\n    while fast and fast.next:\n        slow = slow.next\n        fast = fast.next.next\n        if slow is fast:\n            return True\n    return False', '["Be ready to explain why the two pointers must meet inside a cycle."]'::JSONB, '["infosys","accenture"]'::JSONB, TRUE),
  ('int-p06', 'programming', 'Recursion', 'easy', 'Return the nth Fibonacci number without exponential recursion.', 'Plain recursion repeats the same work many times. Keep only the last two values and loop instead. This takes O(n) time and O(1) space.', E'def fibonacci(n):\n    a, b = 0, 1\n    for _ in range(n):\n        a, b = b, a + b\n    return a', '["Offer memoised recursion as an alternative."]'::JSONB, '["tcs","wipro"]'::JSONB, TRUE),
  ('int-p07', 'programming', 'Strings', 'medium', 'Find the length of the longest substring without repeating characters.', 'Use a sliding window. Remember the last index of each character and move the window''s start past a repeat. Each character is visited once, so it takes O(n) time.', E'def longest_unique(text):\n    last_seen = {}\n    start = best = 0\n    for index, char in enumerate(text):\n        if last_seen.get(char, -1) >= start:\n            start = last_seen[char] + 1\n        last_seen[char] = index\n        best = max(best, index - start + 1)\n    return best', '["Trace \"abba\" by hand. It catches the most common mistake."]'::JSONB, '["accenture","cognizant"]'::JSONB, TRUE)
ON CONFLICT (slug) DO NOTHING;

