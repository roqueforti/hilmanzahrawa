-- ============================================================================
-- PERSONAL JOB RADAR — POSTGRESQL MIGRATION & ROW LEVEL SECURITY (RLS)
-- Private single-user international job intelligence platform for Hilman Zahrawa
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Helper trigger function for updated_at timestamps
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- ============================================================================
-- 1. PROFILES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL DEFAULT 'Hilman Zahrawa',
  primary_role TEXT NOT NULL DEFAULT 'Full-Stack Web Developer',
  positioning TEXT NOT NULL DEFAULT 'Business-oriented web application development, enterprise systems, internal tools, and AI-powered applications.',
  summary TEXT NOT NULL DEFAULT '',
  portfolio_url TEXT NOT NULL DEFAULT 'https://hilmanzahrawa.vercel.app/',
  github_url TEXT,
  linkedin_url TEXT,
  location_country TEXT NOT NULL DEFAULT 'Indonesia',
  timezone TEXT NOT NULL DEFAULT 'Asia/Jakarta',
  preferred_roles TEXT[] NOT NULL DEFAULT ARRAY['Full-Stack Web Developer', 'Next.js Developer', 'Laravel Developer', 'AI Application Developer'],
  completeness_score INTEGER NOT NULL DEFAULT 0 CHECK (completeness_score >= 0 AND completeness_score <= 100),
  revision_history JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 2. SKILLS & PROFILE_SKILLS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL CHECK (category IN ('frontend', 'backend', 'database', 'ai_data', 'design', 'devops', 'other')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.profile_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  skill_id UUID NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
  proficiency TEXT NOT NULL DEFAULT 'working' CHECK (proficiency IN ('familiar', 'working', 'proficient')),
  evidence_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (profile_id, skill_id)
);

-- ============================================================================
-- 3. RADAR EXPERIENCES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.radar_experiences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  company TEXT NOT NULL,
  role TEXT NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT,
  is_current BOOLEAN NOT NULL DEFAULT FALSE,
  description TEXT NOT NULL,
  responsibilities TEXT[] NOT NULL DEFAULT '{}',
  technologies TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 4. PORTFOLIO PROJECTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.portfolio_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  business_domain TEXT NOT NULL,
  problem_addressed TEXT NOT NULL,
  personal_contribution TEXT NOT NULL,
  technologies TEXT[] NOT NULL DEFAULT '{}',
  outcomes TEXT NOT NULL,
  github_url TEXT,
  live_url TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (profile_id, slug)
);

-- ============================================================================
-- 5. USER PREFERENCES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.user_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  target_country TEXT NOT NULL DEFAULT 'Indonesia',
  allowed_employment_types TEXT[] NOT NULL DEFAULT ARRAY['freelance', 'contract', 'part_time'],
  excluded_employment_types TEXT[] NOT NULL DEFAULT ARRAY['full_time', 'onsite'],
  remote_only BOOLEAN NOT NULL DEFAULT TRUE,
  include_unclear_location BOOLEAN NOT NULL DEFAULT TRUE,
  include_unpaid_budgets BOOLEAN NOT NULL DEFAULT TRUE,
  include_undisclosed_budgets BOOLEAN NOT NULL DEFAULT TRUE,
  include_negotiable_budgets BOOLEAN NOT NULL DEFAULT TRUE,
  min_budget_usd NUMERIC,
  preferred_currency TEXT NOT NULL DEFAULT 'USD',
  show_usd_estimate BOOLEAN NOT NULL DEFAULT TRUE,
  timezone TEXT NOT NULL DEFAULT 'Asia/Jakarta',
  match_weights JSONB NOT NULL DEFAULT '{"technical_skills":30,"relevant_experience":25,"job_responsibilities":20,"seniority_compatibility":10,"location_eligibility":10,"employment_type":5}'::jsonb,
  match_thresholds JSONB NOT NULL DEFAULT '{"excellent":90,"strong":75,"potential":60,"low":40}'::jsonb,
  ai_provider TEXT NOT NULL DEFAULT 'gemini',
  ai_model TEXT NOT NULL DEFAULT 'gemini-2.5-flash',
  notifications_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  min_notification_score INTEGER NOT NULL DEFAULT 75,
  notification_frequency TEXT NOT NULL DEFAULT 'realtime' CHECK (notification_frequency IN ('realtime', 'hourly', 'daily')),
  quiet_hours_start TEXT DEFAULT '23:00',
  quiet_hours_end TEXT DEFAULT '07:00',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 6. JOB SOURCES & SOURCE SYNC LOGS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.job_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  source_type TEXT NOT NULL CHECK (source_type IN ('API', 'RSS', 'FEED', 'MANUAL', 'OFFICIAL_INTEGRATION')),
  base_url TEXT NOT NULL,
  integration_method TEXT NOT NULL,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  sync_interval_minutes INTEGER NOT NULL DEFAULT 30 CHECK (sync_interval_minutes >= 5),
  rate_limit_info TEXT,
  last_sync_at TIMESTAMPTZ,
  last_success_at TIMESTAMPTZ,
  last_error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.source_sync_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id UUID NOT NULL REFERENCES public.job_sources(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('RUNNING', 'SUCCESS', 'PARTIAL', 'FAILED', 'SKIPPED')),
  trigger_type TEXT NOT NULL DEFAULT 'SCHEDULED' CHECK (trigger_type IN ('MANUAL', 'SCHEDULED')),
  jobs_fetched INTEGER NOT NULL DEFAULT 0,
  new_jobs INTEGER NOT NULL DEFAULT 0,
  updated_jobs INTEGER NOT NULL DEFAULT 0,
  duplicate_jobs INTEGER NOT NULL DEFAULT 0,
  failed_records INTEGER NOT NULL DEFAULT 0,
  duration_ms INTEGER NOT NULL DEFAULT 0,
  error_message TEXT,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- ============================================================================
-- 7. JOBS & JOB_SKILLS & JOB_SOURCE_LISTINGS (Canonical + Attribution)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id UUID NOT NULL REFERENCES public.job_sources(id) ON DELETE RESTRICT,
  external_id TEXT NOT NULL,
  canonical_job_id UUID REFERENCES public.jobs(id) ON DELETE SET NULL,
  is_duplicate BOOLEAN NOT NULL DEFAULT FALSE,
  title TEXT NOT NULL,
  normalized_title TEXT NOT NULL,
  company_name TEXT NOT NULL,
  normalized_company TEXT NOT NULL,
  company_url TEXT,
  source_url TEXT NOT NULL,
  canonical_url TEXT NOT NULL,
  description TEXT NOT NULL,
  description_html TEXT,
  employment_type TEXT NOT NULL DEFAULT 'unknown' CHECK (employment_type IN ('freelance', 'contract', 'part_time', 'full_time', 'internship', 'unknown')),
  work_arrangement TEXT NOT NULL DEFAULT 'remote' CHECK (work_arrangement IN ('remote', 'hybrid', 'onsite', 'unknown')),
  location_text TEXT NOT NULL DEFAULT '',
  eligible_countries TEXT[] NOT NULL DEFAULT '{}',
  excluded_countries TEXT[] NOT NULL DEFAULT '{}',
  location_restriction_status TEXT NOT NULL DEFAULT 'UNCLEAR' CHECK (location_restriction_status IN ('ELIGIBLE', 'INELIGIBLE', 'UNCLEAR')),
  eligibility_reasons TEXT[] NOT NULL DEFAULT '{}',
  timezone_requirements TEXT,
  work_authorization_required BOOLEAN NOT NULL DEFAULT FALSE,
  salary_min NUMERIC,
  salary_max NUMERIC,
  salary_currency TEXT,
  compensation_type TEXT NOT NULL DEFAULT 'undisclosed' CHECK (compensation_type IN ('hourly', 'fixed_price', 'monthly', 'annual', 'unpaid', 'negotiable', 'undisclosed')),
  budget_disclosed BOOLEAN NOT NULL DEFAULT FALSE,
  estimated_usd_min NUMERIC,
  estimated_usd_max NUMERIC,
  experience_level TEXT DEFAULT 'unspecified',
  required_skills TEXT[] NOT NULL DEFAULT '{}',
  preferred_skills TEXT[] NOT NULL DEFAULT '{}',
  published_at TIMESTAMPTZ,
  first_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  fetched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_verified_active_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  freshness_status TEXT NOT NULL DEFAULT 'NEW' CHECK (freshness_status IN ('NEW', 'RECENTLY_POSTED', 'ACTIVE', 'POSSIBLY_STALE', 'EXPIRED', 'CLOSED')),
  job_status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (job_status IN ('ACTIVE', 'EXPIRED', 'CLOSED', 'DISMISSED')),
  attribution_sources JSONB NOT NULL DEFAULT '[]'::jsonb,
  raw_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (source_id, external_id)
);

CREATE TABLE IF NOT EXISTS public.job_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  skill_name TEXT NOT NULL,
  is_required BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (job_id, skill_name)
);

-- ============================================================================
-- 8. JOB MATCHES (AI + Deterministic Scoring separated from raw job)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.job_matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  profile_fingerprint TEXT NOT NULL,
  analysis_status TEXT NOT NULL DEFAULT 'COMPLETED' CHECK (analysis_status IN ('PENDING', 'COMPLETED', 'FAILED')),
  match_score INTEGER NOT NULL DEFAULT 0 CHECK (match_score >= 0 AND match_score <= 100),
  match_category TEXT NOT NULL DEFAULT 'Poor Match',
  technical_match INTEGER NOT NULL DEFAULT 0 CHECK (technical_match >= 0 AND technical_match <= 100),
  experience_match INTEGER NOT NULL DEFAULT 0 CHECK (experience_match >= 0 AND experience_match <= 100),
  responsibility_match INTEGER NOT NULL DEFAULT 0 CHECK (responsibility_match >= 0 AND responsibility_match <= 100),
  seniority_match INTEGER NOT NULL DEFAULT 0 CHECK (seniority_match >= 0 AND seniority_match <= 100),
  location_eligibility TEXT NOT NULL DEFAULT 'UNCLEAR' CHECK (location_eligibility IN ('ELIGIBLE', 'INELIGIBLE', 'UNCLEAR')),
  employment_type_match INTEGER NOT NULL DEFAULT 0 CHECK (employment_type_match >= 0 AND employment_type_match <= 100),
  matching_skills TEXT[] NOT NULL DEFAULT '{}',
  missing_skills TEXT[] NOT NULL DEFAULT '{}',
  matching_experience TEXT[] NOT NULL DEFAULT '{}',
  relevant_projects JSONB NOT NULL DEFAULT '[]'::jsonb,
  potential_concerns TEXT[] NOT NULL DEFAULT '{}',
  recommendation TEXT NOT NULL DEFAULT 'SKIP' CHECK (recommendation IN ('APPLY', 'REVIEW_ELIGIBILITY', 'SKIP')),
  reasoning_summary TEXT NOT NULL DEFAULT '',
  score_breakdown JSONB NOT NULL DEFAULT '{}'::jsonb,
  ai_provider_used TEXT,
  ai_error TEXT,
  analyzed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (job_id, profile_id)
);

-- ============================================================================
-- 9. SAVED JOBS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.saved_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  priority TEXT NOT NULL DEFAULT 'MEDIUM' CHECK (priority IN ('HIGH', 'MEDIUM', 'LOW')),
  category TEXT NOT NULL DEFAULT 'General',
  notes TEXT NOT NULL DEFAULT '',
  is_interested BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (profile_id, job_id)
);

-- ============================================================================
-- 10. APPLICATIONS & APPLICATION NOTES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  application_status TEXT NOT NULL DEFAULT 'INTERESTED' CHECK (
    application_status IN ('INTERESTED', 'PREPARING', 'APPLIED', 'INTERVIEW', 'OFFER', 'HIRED', 'REJECTED', 'WITHDRAWN', 'EXPIRED')
  ),
  applied_at TIMESTAMPTZ,
  proposal_text TEXT NOT NULL DEFAULT '',
  cover_letter TEXT NOT NULL DEFAULT '',
  expected_budget TEXT,
  contact_person TEXT,
  interview_date TIMESTAMPTZ,
  notes TEXT NOT NULL DEFAULT '',
  next_follow_up_at TIMESTAMPTZ,
  status_history JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (profile_id, job_id)
);

CREATE TABLE IF NOT EXISTS public.application_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 11. NOTIFICATIONS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  job_id UUID REFERENCES public.jobs(id) ON DELETE CASCADE,
  application_id UUID REFERENCES public.applications(id) ON DELETE CASCADE,
  source_id UUID REFERENCES public.job_sources(id) ON DELETE CASCADE,
  notification_type TEXT NOT NULL CHECK (
    notification_type IN ('NEW_JOB', 'EXCELLENT_MATCH', 'STRONG_MATCH', 'SAVED_EXPIRING', 'FOLLOW_UP_DUE', 'SYNC_FAILED', 'NEW_SOURCE')
  ),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  dedupe_key TEXT UNIQUE,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- INDEXES FOR PERFORMANCE (10k+ Jobs)
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_jobs_source_id ON public.jobs(source_id);
CREATE INDEX IF NOT EXISTS idx_jobs_canonical_url ON public.jobs(canonical_url);
CREATE INDEX IF NOT EXISTS idx_jobs_is_duplicate ON public.jobs(is_duplicate);
CREATE INDEX IF NOT EXISTS idx_jobs_location_status ON public.jobs(location_restriction_status);
CREATE INDEX IF NOT EXISTS idx_jobs_employment_type ON public.jobs(employment_type);
CREATE INDEX IF NOT EXISTS idx_jobs_published_at ON public.jobs(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_jobs_first_seen_at ON public.jobs(first_seen_at DESC);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON public.jobs(job_status);
CREATE INDEX IF NOT EXISTS idx_jobs_norm_title_company ON public.jobs(normalized_title, normalized_company);
CREATE INDEX IF NOT EXISTS idx_job_matches_score ON public.job_matches(match_score DESC);
CREATE INDEX IF NOT EXISTS idx_job_matches_status ON public.job_matches(analysis_status);
CREATE INDEX IF NOT EXISTS idx_applications_status ON public.applications(application_status);
CREATE INDEX IF NOT EXISTS idx_applications_follow_up ON public.applications(next_follow_up_at);
CREATE INDEX IF NOT EXISTS idx_notifications_unread ON public.notifications(profile_id, is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sync_logs_source ON public.source_sync_logs(source_id, started_at DESC);

-- ============================================================================
-- UPDATED_AT TRIGGERS
-- ============================================================================
DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_profile_skills_updated_at ON public.profile_skills;
CREATE TRIGGER trg_profile_skills_updated_at BEFORE UPDATE ON public.profile_skills FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_radar_experiences_updated_at ON public.radar_experiences;
CREATE TRIGGER trg_radar_experiences_updated_at BEFORE UPDATE ON public.radar_experiences FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_portfolio_projects_updated_at ON public.portfolio_projects;
CREATE TRIGGER trg_portfolio_projects_updated_at BEFORE UPDATE ON public.portfolio_projects FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_user_preferences_updated_at ON public.user_preferences;
CREATE TRIGGER trg_user_preferences_updated_at BEFORE UPDATE ON public.user_preferences FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_job_sources_updated_at ON public.job_sources;
CREATE TRIGGER trg_job_sources_updated_at BEFORE UPDATE ON public.job_sources FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_jobs_updated_at ON public.jobs;
CREATE TRIGGER trg_jobs_updated_at BEFORE UPDATE ON public.jobs FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_job_matches_updated_at ON public.job_matches;
CREATE TRIGGER trg_job_matches_updated_at BEFORE UPDATE ON public.job_matches FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_saved_jobs_updated_at ON public.saved_jobs;
CREATE TRIGGER trg_saved_jobs_updated_at BEFORE UPDATE ON public.saved_jobs FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_applications_updated_at ON public.applications;
CREATE TRIGGER trg_applications_updated_at BEFORE UPDATE ON public.applications FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- ROW LEVEL SECURITY (STRICT SINGLE-USER PRIVATE ACCESS)
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.radar_experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.source_sync_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.application_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Helper function: verifies the authenticated JWT belongs to an active profile owner
CREATE OR REPLACE FUNCTION public.is_authorized_radar_user()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN (SELECT auth.uid()) IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.profiles p WHERE p.user_id = (SELECT auth.uid())
  );
END;
$$ LANGUAGE plpgsql SECURITY INVOKER STABLE SET search_path = public;

-- Profiles: only the owning authenticated user can read/update
CREATE POLICY "Owner read own profile" ON public.profiles
  FOR SELECT USING ((SELECT auth.uid()) = user_id);
CREATE POLICY "Owner update own profile" ON public.profiles
  FOR UPDATE USING ((SELECT auth.uid()) = user_id);

-- Profile-owned tables
CREATE POLICY "Owner manage profile_skills" ON public.profile_skills
  FOR ALL USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = profile_id AND p.user_id = (SELECT auth.uid())));

CREATE POLICY "Owner manage radar_experiences" ON public.radar_experiences
  FOR ALL USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = profile_id AND p.user_id = (SELECT auth.uid())));

CREATE POLICY "Owner manage portfolio_projects" ON public.portfolio_projects
  FOR ALL USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = profile_id AND p.user_id = (SELECT auth.uid())));

CREATE POLICY "Owner manage user_preferences" ON public.user_preferences
  FOR ALL USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = profile_id AND p.user_id = (SELECT auth.uid())));

CREATE POLICY "Owner manage job_matches" ON public.job_matches
  FOR ALL USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = profile_id AND p.user_id = (SELECT auth.uid())));

CREATE POLICY "Owner manage saved_jobs" ON public.saved_jobs
  FOR ALL USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = profile_id AND p.user_id = (SELECT auth.uid())));

CREATE POLICY "Owner manage applications" ON public.applications
  FOR ALL USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = profile_id AND p.user_id = (SELECT auth.uid())));

CREATE POLICY "Owner manage application_notes" ON public.application_notes
  FOR ALL USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = profile_id AND p.user_id = (SELECT auth.uid())));

CREATE POLICY "Owner manage notifications" ON public.notifications
  FOR ALL USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = profile_id AND p.user_id = (SELECT auth.uid())));

-- Shared operational tables (restricted strictly to authorized single-user)
CREATE POLICY "Authorized user manage skills" ON public.skills
  FOR ALL USING (public.is_authorized_radar_user());

CREATE POLICY "Authorized user read job_sources" ON public.job_sources
  FOR ALL USING (public.is_authorized_radar_user());

CREATE POLICY "Authorized user read sync_logs" ON public.source_sync_logs
  FOR SELECT USING (public.is_authorized_radar_user());

CREATE POLICY "Authorized user manage jobs" ON public.jobs
  FOR ALL USING (public.is_authorized_radar_user());

CREATE POLICY "Authorized user read job_skills" ON public.job_skills
  FOR ALL USING (public.is_authorized_radar_user());
