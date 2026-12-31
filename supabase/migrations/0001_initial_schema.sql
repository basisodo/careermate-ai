-- CareerMate AI — Initial Supabase Schema (PostgreSQL + Row Level Security)
-- Supports single personal user initially, with multi-user isolation via auth.uid().

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Users (mirrors auth.users)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  popia_consent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Candidate Profiles
CREATE TABLE IF NOT EXISTS public.candidate_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  province TEXT NOT NULL DEFAULT 'Gauteng',
  relocation_open BOOLEAN NOT NULL DEFAULT TRUE,
  career_summary TEXT,
  career_direction TEXT,
  future_goals TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Qualifications
CREATE TABLE IF NOT EXISTS public.qualifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  institution TEXT,
  pathway TEXT,
  nqf_level TEXT,
  completion_period TEXT,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Work Experience
CREATE TABLE IF NOT EXISTS public.work_experience (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  role_title TEXT NOT NULL,
  employer TEXT,
  experience_type TEXT NOT NULL DEFAULT 'WIL / In-service Training',
  duration_months INTEGER NOT NULL DEFAULT 12,
  duration_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  duties TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Skills
CREATE TABLE IF NOT EXISTS public.skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Finance & Accounting',
  proficiency TEXT DEFAULT 'Intermediate',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Candidate Documents
CREATE TABLE IF NOT EXISTS public.candidate_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  document_type TEXT NOT NULL, -- 'CV', 'Certificate', 'Transcript', 'ID', 'Other'
  storage_path TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes BIGINT NOT NULL,
  extracted_data JSONB,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Vacancy Sources
CREATE TABLE IF NOT EXISTS public.vacancy_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  source_type TEXT NOT NULL, -- 'DPSA', 'Provincial', 'Municipal', 'PublicEntity', 'Private', 'API/RSS'
  base_url TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_checked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Vacancies
CREATE TABLE IF NOT EXISTS public.vacancies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id UUID REFERENCES public.vacancy_sources(id) ON DELETE SET NULL,
  external_id TEXT,
  title TEXT NOT NULL,
  employer TEXT NOT NULL,
  department TEXT,
  province TEXT,
  location TEXT,
  salary_text TEXT,
  employment_type TEXT,
  qualification_req TEXT,
  experience_req TEXT,
  essential_skills TEXT[] DEFAULT '{}',
  preferred_skills TEXT[] DEFAULT '{}',
  application_instructions TEXT,
  application_email TEXT,
  original_url TEXT NOT NULL,
  published_at TIMESTAMPTZ,
  closing_date DATE,
  discovered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_verified_at TIMESTAMPTZ,
  verification_status TEXT NOT NULL DEFAULT 'unverified', -- 'verified', 'unverified', 'expired'
  content_hash TEXT NOT NULL UNIQUE
);

-- 9. Job Matches
CREATE TABLE IF NOT EXISTS public.job_matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  vacancy_id UUID NOT NULL REFERENCES public.vacancies(id) ON DELETE CASCADE,
  suitability_score INTEGER NOT NULL CHECK (suitability_score >= 0 AND suitability_score <= 100),
  category TEXT NOT NULL, -- 'Strong match', 'Potential match', 'Low match', 'Not eligible'
  mandatory_met BOOLEAN NOT NULL DEFAULT FALSE,
  explanation JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, vacancy_id)
);

-- 10. Generated Documents
CREATE TABLE IF NOT EXISTS public.generated_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  vacancy_id UUID NOT NULL REFERENCES public.vacancies(id) ON DELETE CASCADE,
  doc_type TEXT NOT NULL, -- 'CV', 'CoverLetter', 'Email'
  content_markdown TEXT NOT NULL,
  docx_path TEXT,
  pdf_path TEXT,
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Applications (Unique per user + vacancy to prevent duplicates)
CREATE TABLE IF NOT EXISTS public.applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  vacancy_id UUID NOT NULL REFERENCES public.vacancies(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'New vacancy',
  application_method TEXT NOT NULL DEFAULT 'email', -- 'email', 'manual_portal'
  submitted_at TIMESTAMPTZ,
  email_recipient TEXT,
  notes TEXT,
  follow_up_date DATE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, vacancy_id)
);

-- 12. Email Logs
CREATE TABLE IF NOT EXISTS public.email_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  application_id UUID REFERENCES public.applications(id) ON DELETE SET NULL,
  gmail_message_id TEXT,
  recipient TEXT NOT NULL,
  subject TEXT NOT NULL,
  status TEXT NOT NULL, -- 'sent', 'failed', 'bounced'
  error_message TEXT,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. Interviews
CREATE TABLE IF NOT EXISTS public.interviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  application_id UUID NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  scheduled_at TIMESTAMPTZ NOT NULL,
  format TEXT DEFAULT 'Online',
  notes TEXT,
  outcome TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. Notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. Automation Settings
CREATE TABLE IF NOT EXISTS public.automation_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  master_paused BOOLEAN NOT NULL DEFAULT FALSE,
  min_match_score INTEGER NOT NULL DEFAULT 75,
  auto_send_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  provinces TEXT[] NOT NULL DEFAULT ARRAY['Eastern Cape','Free State','Gauteng','KwaZulu-Natal','Limpopo','Mpumalanga','North West','Northern Cape','Western Cape'],
  employment_types TEXT[] NOT NULL DEFAULT ARRAY['Permanent','Fixed-term','Temporary','Internship','In-service training','Graduate programme','Learnership'],
  job_titles TEXT[] NOT NULL DEFAULT ARRAY['Financial Administrator','Finance Administrator','Finance Officer','Finance Clerk','Financial Accountant','Junior Accountant','Management Accountant','Accounts Assistant','Creditors Clerk','Debtors Clerk','Payroll Administrator','Budget Officer','Financial Analyst','Accounting Clerk','Finance Intern','Graduate Finance Trainee'],
  notify_dashboard BOOLEAN NOT NULL DEFAULT TRUE,
  notify_email BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. Audit Logs
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.candidate_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.qualifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.candidate_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.generated_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.automation_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies (Users can only access their own records)
CREATE POLICY "Users own data" ON public.users FOR ALL USING (auth.uid() = id);
CREATE POLICY "Profiles own data" ON public.candidate_profiles FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Qualifications own data" ON public.qualifications FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Experience own data" ON public.work_experience FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Skills own data" ON public.skills FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Documents own data" ON public.candidate_documents FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Matches own data" ON public.job_matches FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Generated docs own data" ON public.generated_documents FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Applications own data" ON public.applications FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Email logs own data" ON public.email_logs FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Interviews own data" ON public.interviews FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Notifications own data" ON public.notifications FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Settings own data" ON public.automation_settings FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Audit logs own data" ON public.audit_logs FOR SELECT USING (auth.uid() = user_id);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_vacancies_closing_date ON public.vacancies(closing_date);
CREATE INDEX IF NOT EXISTS idx_vacancies_province ON public.vacancies(province);
CREATE INDEX IF NOT EXISTS idx_applications_user_status ON public.applications(user_id, status);
CREATE INDEX IF NOT EXISTS idx_job_matches_user_score ON public.job_matches(user_id, suitability_score DESC);
