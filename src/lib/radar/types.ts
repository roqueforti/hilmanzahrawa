export type EmploymentType =
  | 'freelance'
  | 'contract'
  | 'part_time'
  | 'full_time'
  | 'internship'
  | 'unknown';

export type WorkArrangement = 'remote' | 'hybrid' | 'onsite' | 'unknown';

export type LocationRestrictionStatus = 'ELIGIBLE' | 'INELIGIBLE' | 'UNCLEAR';

export type CompensationType =
  | 'hourly'
  | 'fixed_price'
  | 'monthly'
  | 'annual'
  | 'unpaid'
  | 'negotiable'
  | 'undisclosed';

export type FreshnessStatus =
  | 'NEW'
  | 'RECENTLY_POSTED'
  | 'ACTIVE'
  | 'POSSIBLY_STALE'
  | 'EXPIRED'
  | 'CLOSED';

export type JobStatus = 'ACTIVE' | 'EXPIRED' | 'CLOSED' | 'DISMISSED';

export type MatchCategory =
  | 'Excellent Match'
  | 'Strong Match'
  | 'Potential Match'
  | 'Low Match'
  | 'Poor Match';

export type ApplicationStatus =
  | 'INTERESTED'
  | 'PREPARING'
  | 'APPLIED'
  | 'INTERVIEW'
  | 'OFFER'
  | 'HIRED'
  | 'REJECTED'
  | 'WITHDRAWN'
  | 'EXPIRED';

export type SavedPriority = 'HIGH' | 'MEDIUM' | 'LOW';

export type SourceType = 'API' | 'RSS' | 'FEED' | 'MANUAL' | 'OFFICIAL_INTEGRATION';

export type SkillCategory =
  | 'frontend'
  | 'backend'
  | 'database'
  | 'ai_data'
  | 'design'
  | 'devops'
  | 'other';

export interface ProfileSkillItem {
  id?: string;
  skill_id?: string;
  name: string;
  slug: string;
  category: SkillCategory;
  proficiency: 'familiar' | 'working' | 'proficient';
  evidence_note?: string | null;
}

export interface ExperienceItem {
  id?: string;
  company: string;
  role: string;
  start_date: string;
  end_date?: string | null;
  is_current: boolean;
  description: string;
  responsibilities: string[];
  technologies: string[];
}

export interface PortfolioProjectItem {
  id?: string;
  title: string;
  slug: string;
  business_domain: string;
  problem_addressed: string;
  personal_contribution: string;
  technologies: string[];
  outcomes: string;
  github_url?: string | null;
  live_url?: string | null;
  is_featured: boolean;
}

export interface MatchWeights {
  technical_skills: number;
  relevant_experience: number;
  job_responsibilities: number;
  seniority_compatibility: number;
  location_eligibility: number;
  employment_type: number;
}

export interface MatchThresholds {
  excellent: number;
  strong: number;
  potential: number;
  low: number;
}

export interface UserPreferences {
  id?: string;
  target_country: string;
  allowed_employment_types: EmploymentType[];
  excluded_employment_types: string[];
  remote_only: boolean;
  include_unclear_location: boolean;
  include_unpaid_budgets: boolean;
  include_undisclosed_budgets: boolean;
  include_negotiable_budgets: boolean;
  min_budget_usd?: number | null;
  preferred_currency: string;
  show_usd_estimate: boolean;
  timezone: string;
  match_weights: MatchWeights;
  match_thresholds: MatchThresholds;
  ai_provider: string;
  ai_model: string;
  notifications_enabled: boolean;
  min_notification_score: number;
  notification_frequency: 'realtime' | 'hourly' | 'daily';
  quiet_hours_start?: string | null;
  quiet_hours_end?: string | null;
}

export interface RadarProfile {
  id: string;
  user_id: string;
  email: string;
  full_name: string;
  primary_role: string;
  positioning: string;
  summary: string;
  portfolio_url: string;
  github_url?: string | null;
  linkedin_url?: string | null;
  location_country: string;
  timezone: string;
  preferred_roles: string[];
  completeness_score: number;
  skills: ProfileSkillItem[];
  experiences: ExperienceItem[];
  portfolio_projects: PortfolioProjectItem[];
  preferences: UserPreferences;
}

export interface NormalizedJobInput {
  external_id: string;
  title: string;
  company_name: string;
  company_url?: string | null;
  source_url: string;
  canonical_url: string;
  description: string;
  description_html?: string | null;
  employment_type: EmploymentType;
  work_arrangement: WorkArrangement;
  location_text: string;
  eligible_countries: string[];
  excluded_countries: string[];
  salary_min?: number | null;
  salary_max?: number | null;
  salary_currency?: string | null;
  compensation_type: CompensationType;
  budget_disclosed: boolean;
  experience_level?: string | null;
  required_skills: string[];
  preferred_skills: string[];
  published_at?: string | null;
  expires_at?: string | null;
  raw_payload: Record<string, unknown>;
}

export interface AIAnalysisOutput {
  match_score: number;
  match_category: MatchCategory;
  technical_match: number;
  experience_match: number;
  responsibility_match: number;
  seniority_match: number;
  location_eligibility: LocationRestrictionStatus;
  employment_type_match: number;
  matching_skills: string[];
  missing_skills: string[];
  matching_experience: string[];
  relevant_projects: Array<{
    title: string;
    reason: string;
    url?: string | null;
  }>;
  potential_concerns: string[];
  recommendation: 'APPLY' | 'REVIEW_ELIGIBILITY' | 'SKIP';
  reasoning_summary: string;
}

export interface JobSourceRecord {
  id: string;
  name: string;
  slug: string;
  source_type: SourceType;
  base_url: string;
  integration_method: string;
  is_enabled: boolean;
  sync_interval_minutes: number;
  rate_limit_info?: string | null;
  last_sync_at?: string | null;
  last_success_at?: string | null;
  last_error?: string | null;
}

export interface JobWithMatch {
  id: string;
  source_id: string;
  external_id: string;
  title: string;
  company_name: string;
  company_url?: string | null;
  source_url: string;
  canonical_url: string;
  description: string;
  employment_type: EmploymentType;
  work_arrangement: WorkArrangement;
  location_text: string;
  eligible_countries: string[];
  excluded_countries: string[];
  location_restriction_status: LocationRestrictionStatus;
  eligibility_reasons: string[];
  salary_min?: number | null;
  salary_max?: number | null;
  salary_currency?: string | null;
  compensation_type: CompensationType;
  budget_disclosed: boolean;
  estimated_usd_min?: number | null;
  estimated_usd_max?: number | null;
  experience_level?: string | null;
  required_skills: string[];
  preferred_skills: string[];
  published_at?: string | null;
  first_seen_at: string;
  last_seen_at: string;
  freshness_status: FreshnessStatus;
  job_status: JobStatus;
  attribution_sources?: Array<{ source_slug: string; source_name: string; url: string }>;
  job_sources?: { name: string; slug: string; source_type: SourceType } | null;
  job_matches?: Array<
    AIAnalysisOutput & {
      id: string;
      analysis_status: 'PENDING' | 'COMPLETED' | 'FAILED';
      analyzed_at: string;
      ai_provider_used?: string | null;
      score_breakdown?: Record<string, unknown>;
    }
  >;
  saved_jobs?: Array<{
    id: string;
    priority: SavedPriority;
    category: string;
    notes: string;
    is_interested: boolean;
  }>;
  applications?: Array<{
    id: string;
    application_status: ApplicationStatus;
    applied_at?: string | null;
    next_follow_up_at?: string | null;
  }>;
}
