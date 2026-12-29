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
