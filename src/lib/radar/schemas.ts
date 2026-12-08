import { z } from 'zod';

export const employmentTypeSchema = z.enum([
  'freelance',
  'contract',
  'part_time',
  'full_time',
  'internship',
  'unknown',
]);

export const locationStatusSchema = z.enum(['ELIGIBLE', 'INELIGIBLE', 'UNCLEAR']);

export const compensationTypeSchema = z.enum([
  'hourly',
  'fixed_price',
  'monthly',
  'annual',
  'unpaid',
  'negotiable',
  'undisclosed',
]);

export const aiAnalysisSchema = z.object({
  match_score: z.number().int().min(0).max(100),
  match_category: z.enum([
    'Excellent Match',
    'Strong Match',
    'Potential Match',
    'Low Match',
    'Poor Match',
  ]),
  technical_match: z.number().int().min(0).max(100),
  experience_match: z.number().int().min(0).max(100),
  responsibility_match: z.number().int().min(0).max(100),
  seniority_match: z.number().int().min(0).max(100),
  location_eligibility: locationStatusSchema,
  employment_type_match: z.number().int().min(0).max(100),
  matching_skills: z.array(z.string()).default([]),
  missing_skills: z.array(z.string()).default([]),
  matching_experience: z.array(z.string()).default([]),
  relevant_projects: z
    .array(
      z.object({
        title: z.string(),
        reason: z.string(),
        url: z.string().nullable().optional(),
      })
    )
    .default([]),
  potential_concerns: z.array(z.string()).default([]),
  recommendation: z.enum(['APPLY', 'REVIEW_ELIGIBILITY', 'SKIP']),
  reasoning_summary: z.string().min(1).max(1200),
});

export const profileUpdateSchema = z.object({
  full_name: z.string().min(2).max(120),
  primary_role: z.string().min(2).max(120),
  positioning: z.string().min(5).max(500),
  summary: z.string().max(3000),
  portfolio_url: z.string().url(),
  github_url: z.string().url().nullable().optional().or(z.literal('')),
  linkedin_url: z.string().url().nullable().optional().or(z.literal('')),
  preferred_roles: z.array(z.string()).min(1).max(20),
});

export const skillInputSchema = z.object({
  name: z.string().min(1).max(80),
  category: z.enum(['frontend', 'backend', 'database', 'ai_data', 'design', 'devops', 'other']),
  proficiency: z.enum(['familiar', 'working', 'proficient']),
  evidence_note: z.string().max(300).nullable().optional(),
});

export const experienceInputSchema = z.object({
  id: z.string().uuid().optional(),
  company: z.string().min(2).max(140),
  role: z.string().min(2).max(140),
  start_date: z.string().min(2).max(40),
  end_date: z.string().max(40).nullable().optional(),
  is_current: z.boolean().default(false),
  description: z.string().min(10).max(2500),
  responsibilities: z.array(z.string()).default([]),
  technologies: z.array(z.string()).default([]),
});

export const projectInputSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().min(2).max(160),
  business_domain: z.string().min(2).max(140),
  problem_addressed: z.string().min(5).max(1500),
  personal_contribution: z.string().min(5).max(1500),
  technologies: z.array(z.string()).default([]),
  outcomes: z.string().min(5).max(1000),
  github_url: z.string().url().nullable().optional().or(z.literal('')),
  live_url: z.string().url().nullable().optional().or(z.literal('')),
  is_featured: z.boolean().default(true),
});

export const preferencesUpdateSchema = z.object({
  target_country: z.string().min(2).max(80).default('Indonesia'),
  allowed_employment_types: z.array(employmentTypeSchema).min(1),
  remote_only: z.boolean(),
  include_unclear_location: z.boolean(),
  include_unpaid_budgets: z.boolean(),
  include_undisclosed_budgets: z.boolean(),
  include_negotiable_budgets: z.boolean(),
  min_budget_usd: z.number().nonnegative().nullable().optional(),
  preferred_currency: z.string().min(3).max(6).default('USD'),
  show_usd_estimate: z.boolean().default(true),
  timezone: z.string().min(2).max(80).default('Asia/Jakarta'),
  match_weights: z
    .object({
      technical_skills: z.number().min(0).max(100),
      relevant_experience: z.number().min(0).max(100),
      job_responsibilities: z.number().min(0).max(100),
      seniority_compatibility: z.number().min(0).max(100),
      location_eligibility: z.number().min(0).max(100),
      employment_type: z.number().min(0).max(100),
    })
    .refine(
      (w) =>
        w.technical_skills +
          w.relevant_experience +
          w.job_responsibilities +
          w.seniority_compatibility +
          w.location_eligibility +
          w.employment_type ===
        100,
      { message: 'Match weights must sum to 100%' }
    ),
  match_thresholds: z.object({
    excellent: z.number().min(50).max(100),
    strong: z.number().min(30).max(95),
    potential: z.number().min(20).max(85),
    low: z.number().min(0).max(70),
  }),
  notifications_enabled: z.boolean(),
  min_notification_score: z.number().int().min(0).max(100),
  notification_frequency: z.enum(['realtime', 'hourly', 'daily']),
  quiet_hours_start: z.string().nullable().optional(),
  quiet_hours_end: z.string().nullable().optional(),
});

export const savedJobInputSchema = z.object({
  job_id: z.string().uuid(),
  priority: z.enum(['HIGH', 'MEDIUM', 'LOW']).default('MEDIUM'),
  category: z.string().min(1).max(60).default('General'),
  notes: z.string().max(4000).default(''),
  is_interested: z.boolean().default(true),
});

export const applicationInputSchema = z.object({
  job_id: z.string().uuid(),
  application_status: z.enum([
    'INTERESTED',
    'PREPARING',
    'APPLIED',
    'INTERVIEW',
    'OFFER',
    'HIRED',
    'REJECTED',
    'WITHDRAWN',
    'EXPIRED',
  ]),
  applied_at: z.string().nullable().optional(),
  proposal_text: z.string().max(10000).optional(),
  cover_letter: z.string().max(10000).optional(),
  expected_budget: z.string().max(120).nullable().optional(),
  contact_person: z.string().max(120).nullable().optional(),
  interview_date: z.string().nullable().optional(),
  notes: z.string().max(5000).optional(),
  next_follow_up_at: z.string().nullable().optional(),
});

export const manualJobImportSchema = z.object({
  source_slug: z.enum(['upwork', 'linkedin', 'manual']).default('upwork'),
  title: z.string().min(3).max(200),
  company_name: z.string().min(1).max(160).default('Client / Confidential'),
  source_url: z.string().url(),
  description: z.string().min(20).max(20000),
  employment_type: employmentTypeSchema.default('freelance'),
  work_arrangement: z.enum(['remote', 'hybrid', 'onsite', 'unknown']).default('remote'),
  location_text: z.string().max(200).default('Remote'),
  salary_min: z.number().nonnegative().nullable().optional(),
  salary_max: z.number().nonnegative().nullable().optional(),
  salary_currency: z.string().max(8).nullable().optional(),
  compensation_type: compensationTypeSchema.default('undisclosed'),
  required_skills: z.array(z.string()).default([]),
});

export const assistantRequestSchema = z.object({
  job_id: z.string().uuid(),
  task: z.enum([
    'proposal',
    'cover_letter',
    'budget_guidance',
    'quality_review',
    'client_qa',
  ]),
  draft_text: z.string().max(10000).optional(),
  client_question: z.string().max(2000).optional(),
});
