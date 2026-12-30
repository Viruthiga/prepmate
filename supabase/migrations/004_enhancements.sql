-- PrepMate Enhancements Migration (004)
-- Adds missing profile/question/company fields, AI conversation history tables,
-- atomic mock-test answer saving, and Supabase Storage buckets with RLS.
-- Idempotent: safe to run on existing databases.

-- =============================================================================
-- 1. PROFILE, QUESTION, AND COMPANY FIELD ENHANCEMENTS
-- =============================================================================

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS phone TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS avatar_url TEXT;

ALTER TABLE public.questions
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;

CREATE INDEX IF NOT EXISTS idx_questions_is_active ON public.questions(is_active);

-- Update safe student-facing view to only expose active questions (still no answers)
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
FROM public.questions
WHERE is_active = TRUE;

ALTER TABLE public.companies
  ADD COLUMN IF NOT EXISTS website TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;

CREATE INDEX IF NOT EXISTS idx_companies_is_active ON public.companies(is_active);

-- =============================================================================
-- 2. TEST ATTEMPT DRAFT ANSWERS (for save-as-you-go during timed mock tests)
-- =============================================================================

ALTER TABLE public.test_attempts
  ADD COLUMN IF NOT EXISTS draft_answers JSONB NOT NULL DEFAULT '{}'::JSONB;

-- =============================================================================
-- 3. AI CONVERSATIONS & MESSAGES (PrepMate AI history)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.ai_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  feature TEXT NOT NULL DEFAULT 'general' CHECK (
    feature IN ('aptitude_assistant', 'resume_review', 'interview_coach', 'study_plan', 'general')
  ),
  title TEXT NOT NULL DEFAULT 'PrepMate AI Session',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_conversations_user_id ON public.ai_conversations(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_conversations_updated_at ON public.ai_conversations(updated_at DESC);

DROP TRIGGER IF EXISTS trg_ai_conversations_updated_at ON public.ai_conversations;
CREATE TRIGGER trg_ai_conversations_updated_at
  BEFORE UPDATE ON public.ai_conversations
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE TABLE IF NOT EXISTS public.ai_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.ai_conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_messages_conversation_id ON public.ai_messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_ai_messages_user_id ON public.ai_messages(user_id);

-- Update ai_usage_logs feature constraint to include study_plan
ALTER TABLE public.ai_usage_logs
  DROP CONSTRAINT IF EXISTS ai_usage_logs_feature_check;
ALTER TABLE public.ai_usage_logs
  ADD CONSTRAINT ai_usage_logs_feature_check
  CHECK (feature IN ('aptitude_assistant', 'resume_review', 'interview_coach', 'study_plan'));

-- Enable RLS for AI conversations and messages
ALTER TABLE public.ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own ai conversations" ON public.ai_conversations;
CREATE POLICY "Users can manage own ai conversations"
  ON public.ai_conversations FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can manage own ai messages" ON public.ai_messages;
CREATE POLICY "Users can manage own ai messages"
  ON public.ai_messages FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- =============================================================================
-- 4. SUPABASE STORAGE BUCKETS & POLICIES
-- =============================================================================

-- Student profile avatars (publicly readable, user-scoped write)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  TRUE,
  2097152, -- 2 MB
  ARRAY['image/png', 'image/jpeg', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Resume attachments (PRIVATE bucket - accessed only via signed URLs or owner)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'resumes',
  'resumes',
  FALSE,
  5242880, -- 5 MB
  ARRAY['application/pdf']
)
ON CONFLICT (id) DO NOTHING;

-- Company logos (publicly readable, admin-managed)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'company-logos',
  'company-logos',
  TRUE,
  2097152, -- 2 MB
  ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS policies
DROP POLICY IF EXISTS "Students can manage own avatar" ON storage.objects;
CREATE POLICY "Students can manage own avatar"
  ON storage.objects FOR ALL
  TO authenticated
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::TEXT)
  WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::TEXT);

DROP POLICY IF EXISTS "Students can manage own private resumes" ON storage.objects;
CREATE POLICY "Students can manage own private resumes"
  ON storage.objects FOR ALL
  TO authenticated
  USING (bucket_id = 'resumes' AND (storage.foldername(name))[1] = auth.uid()::TEXT)
  WITH CHECK (bucket_id = 'resumes' AND (storage.foldername(name))[1] = auth.uid()::TEXT);

DROP POLICY IF EXISTS "Admins can manage company logos" ON storage.objects;
CREATE POLICY "Admins can manage company logos"
  ON storage.objects FOR ALL
  TO authenticated
  USING (bucket_id = 'company-logos' AND public.is_admin())
  WITH CHECK (bucket_id = 'company-logos' AND public.is_admin());
