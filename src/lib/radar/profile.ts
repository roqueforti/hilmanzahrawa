import crypto from 'node:crypto';
import type { User } from '@supabase/supabase-js';
import { getRadarAdminClient } from './auth';
import type {
  ExperienceItem,
  PortfolioProjectItem,
  ProfileSkillItem,
  RadarProfile,
  SkillCategory,
  UserPreferences,
} from './types';

export const INITIAL_VERIFIED_SKILLS: Array<{
  name: string;
  slug: string;
  category: SkillCategory;
  proficiency: 'familiar' | 'working' | 'proficient';
  evidence_note: string;
}> = [
  { name: 'Next.js', slug: 'nextjs', category: 'frontend', proficiency: 'proficient', evidence_note: 'CertiMatch, Dua Sisi POS, BrewTech, Portfolio' },
  { name: 'React', slug: 'react', category: 'frontend', proficiency: 'proficient', evidence_note: 'Dua Sisi POS, Hay Day Store, CertiMatch' },
  { name: 'TypeScript', slug: 'typescript', category: 'frontend', proficiency: 'proficient', evidence_note: 'Next.js production applications' },
  { name: 'JavaScript', slug: 'javascript', category: 'frontend', proficiency: 'proficient', evidence_note: 'Frontend interactivity & Alpine.js integrations' },
  { name: 'HTML', slug: 'html', category: 'frontend', proficiency: 'proficient', evidence_note: 'Semantic web & Blade templates' },
  { name: 'CSS', slug: 'css', category: 'frontend', proficiency: 'proficient', evidence_note: 'Responsive layouts & custom styling' },
  { name: 'Tailwind CSS', slug: 'tailwind-css', category: 'frontend', proficiency: 'proficient', evidence_note: 'LAYARPAL, LSP PAL, PALKA, HCA, CertiMatch' },
  { name: 'Alpine.js', slug: 'alpinejs', category: 'frontend', proficiency: 'working', evidence_note: 'PALKA, Internship PAL' },
  { name: 'Inertia.js', slug: 'inertiajs', category: 'frontend', proficiency: 'familiar', evidence_note: 'Laravel SPA architecture' },
  { name: 'Laravel', slug: 'laravel', category: 'backend', proficiency: 'proficient', evidence_note: 'LAYARPAL, LSP PAL, PALKA, HCA, Internship PAL' },
  { name: 'PHP', slug: 'php', category: 'backend', proficiency: 'proficient', evidence_note: 'PHP 8.3 enterprise applications at PT PAL Indonesia' },
  { name: 'Node.js', slug: 'nodejs', category: 'backend', proficiency: 'working', evidence_note: 'Next.js server runtime & API services' },
  { name: 'REST API', slug: 'rest-api', category: 'backend', proficiency: 'working', evidence_note: 'API routes, integrations & webhooks' },
  { name: 'Authentication & Authorization', slug: 'auth-rbac', category: 'backend', proficiency: 'working', evidence_note: 'Role-based workspaces & Supabase/Laravel Auth' },
  { name: 'SQL', slug: 'sql', category: 'database', proficiency: 'proficient', evidence_note: 'PostgreSQL & MySQL relational design' },
  { name: 'PostgreSQL', slug: 'postgresql', category: 'database', proficiency: 'working', evidence_note: 'PALKA, HCA Insights, Supabase' },
  { name: 'MySQL', slug: 'mysql', category: 'database', proficiency: 'proficient', evidence_note: 'LAYARPAL, LSP PAL, Internship PAL' },
  { name: 'Python', slug: 'python', category: 'ai_data', proficiency: 'working', evidence_note: 'CertiMatch NLP pipeline' },
  { name: 'Natural Language Processing', slug: 'nlp', category: 'ai_data', proficiency: 'working', evidence_note: 'PDF extraction & text normalization in CertiMatch' },
  { name: 'TF-IDF', slug: 'tf-idf', category: 'ai_data', proficiency: 'working', evidence_note: 'Text vectorization & similarity benchmarking' },
  { name: 'Cosine Similarity', slug: 'cosine-similarity', category: 'ai_data', proficiency: 'working', evidence_note: 'CertiMatch competency matching scoring' },
  { name: 'Sentence Transformers', slug: 'sentence-transformers', category: 'ai_data', proficiency: 'working', evidence_note: 'all-MiniLM-L6-v2 embeddings in CertiMatch' },
  { name: 'Power BI', slug: 'power-bi', category: 'ai_data', proficiency: 'working', evidence_note: 'BI reporting & data visualization' },
  { name: 'Looker Studio', slug: 'looker-studio', category: 'ai_data', proficiency: 'working', evidence_note: 'Operational & analytics dashboards' },
  { name: 'Figma', slug: 'figma', category: 'design', proficiency: 'proficient', evidence_note: 'ProFile+ HRIS, Disnakertrans Jatim, JayaTrans' },
  { name: 'UI/UX Implementation', slug: 'ui-ux-implementation', category: 'design', proficiency: 'proficient', evidence_note: 'Production responsive implementation' },
  { name: 'Dashboard Design', slug: 'dashboard-design', category: 'design', proficiency: 'proficient', evidence_note: 'HCA Insights, PALKA, ProFile+' },
];

export const INITIAL_VERIFIED_EXPERIENCES: ExperienceItem[] = [
  {
    company: 'PT PAL Indonesia (Persero)',
    role: 'HRIS Developer — Human Capital Management Division',
    start_date: 'Apr 2026',
    end_date: null,
    is_current: true,
    description:
      'Developing and maintaining internal Human Capital Management and HRIS web applications to digitize personnel workflows, correspondence approvals, competency certification, and workforce analytics.',
    responsibilities: [
      'Translate multi-tier HR and administrative requirements into Laravel and Livewire web modules.',
      'Build relational database schemas, automated PDF/document generation, and executive analytics dashboards.',
      'Collaborate with HR stakeholders to maintain and improve production internal tools.',
    ],
    technologies: ['Laravel', 'PHP', 'Livewire', 'PostgreSQL', 'MySQL', 'Tailwind CSS'],
  },
  {
    company: 'Mandala Pure Love',
    role: 'Web Developer',
    start_date: 'Dec 2025',
    end_date: 'Apr 2026',
    is_current: false,
    description:
      'Contributed to the BrewTech web platform under the Innovillage program, handling requirements analysis, frontend and backend development, database structure, and deployment.',
    responsibilities: [
      'Implemented accessible training and placement modules with Next.js and TypeScript.',
      'Designed database tables and authentication flows with Supabase.',
    ],
    technologies: ['Next.js', 'TypeScript', 'Supabase', 'Tailwind CSS'],
  },
  {
    company: 'Social Economic Accelerator Lab (SEAL)',
    role: 'UI/UX Designer',
    start_date: 'Aug 2025',
    end_date: 'Dec 2025',
    is_current: false,
    description:
      'Designed responsive web interfaces and CMS dashboard layouts for the East Java Manpower and Transmigration Office (Disnakertrans Jatim) and ProFile+ HR Management System.',
    responsibilities: [
      'Created Figma design systems and developer-ready responsive specifications.',
      'Structured accessible public-sector navigation and HRIS dashboard layouts.',
    ],
    technologies: ['Figma', 'UI/UX Implementation', 'Dashboard Design'],
  },
];

export const INITIAL_VERIFIED_PROJECTS: PortfolioProjectItem[] = [
  {
    title: 'CertiMatch — AI & NLP Certification Matching System',
    slug: 'certimatch',
    business_domain: 'EdTech & AI Competency Matching',
    problem_addressed:
      'Academic programs and evaluators manually compared PDF competency certificates against professional standards, causing slow and inconsistent reviews.',
    personal_contribution:
      'Designed and built the full-stack Next.js application, PDF text-extraction workflow, Python NLP similarity pipeline, and admin review dashboard.',
    technologies: ['Next.js', 'TypeScript', 'Python', 'Sentence Transformers', 'TF-IDF', 'Cosine Similarity', 'Prisma', 'Tailwind CSS'],
    outcomes: 'Replaced manual spreadsheet comparison with automated semantic similarity scoring and an auditable review history.',
    github_url: 'https://github.com/roqueforti/Skripsi-Hilman-Zahrawa-Budiarto',
    live_url: null,
    is_featured: true,
  },
  {
    title: 'LAYARPAL — Official E-Office & Digital Correspondence Platform',
    slug: 'persuratan-pal',
    business_domain: 'Enterprise E-Office & Governance',
    problem_addressed:
      'Paper-based and decentralized letter drafting created approval bottlenecks, formatting inconsistencies, and document numbering collisions.',
    personal_contribution:
      'Contributed to full-stack feature development, role-based approval routing, live document preview, automated numbering logic, QR verification, and the ID card studio.',
    technologies: ['Laravel', 'PHP', 'Livewire', 'Tailwind CSS', 'MySQL', 'SQLite'],
    outcomes: 'Standardized official correspondence formatting, enforced collision-free numbering, and enabled QR-verifiable digital signatures.',
    github_url: 'https://github.com/roqueforti/persuratan-pal',
    live_url: null,
    is_featured: true,
  },
  {
    title: 'LSP PAL — Maritime & Defense Professional Certification Platform',
    slug: 'lsp-pal',
    business_domain: 'Certification Body & Assessment System',
    problem_addressed:
      'Managing candidate assessment portfolios (FR.APL-01/02), assessor assignments, competency matrices, and corporate billing across separate files made audit tracking difficult.',
    personal_contribution:
      'Collaborated on system architecture and implemented multi-role workspaces, assessment event workflows, competency mapping, and automated document generation.',
    technologies: ['Laravel', 'PHP', 'Livewire', 'Tailwind CSS', 'MySQL'],
    outcomes: 'Unified candidate registration, assessor evaluation, provisional decree (SKL) generation, and corporate billing into one traceable workflow.',
    github_url: 'https://github.com/angelaudia/lsp-pal',
    live_url: null,
    is_featured: true,
  },
  {
    title: 'HCA Insights & HRIS Analytics Portal',
    slug: 'hca-pal',
    business_domain: 'HRIS & Executive Analytics',
    problem_addressed:
      'HR leadership needed consolidated visibility across recruitment funnels, innovation programs, competency assessments, and operational metrics without pulling separate reports.',
    personal_contribution:
      'Contributed to dashboard development, SQL data aggregation, interactive Chart.js views, and frontend UI implementation.',
    technologies: ['Laravel', 'PHP', 'PostgreSQL', 'Tailwind CSS', 'Chart.js'],
    outcomes: 'Consolidated core Human Capital modules into interactive, filterable executive dashboards.',
    github_url: 'https://github.com/hakan009/HCA-PAL',
    live_url: null,
    is_featured: true,
  },
  {
    title: 'Internship PAL — End-to-End Enterprise Internship Management',
    slug: 'internship-pal',
    business_domain: 'HR Administration & Applicant Tracking',
    problem_addressed:
      'Coordinating internship quotas across work units, screening applicants, tracking attendance, and issuing ID cards and certificates required heavy manual administration.',
    personal_contribution:
      'Contributed to quota approval workflows, applicant screening tables, attendance tracking, and the interactive ID card and certificate template studios.',
    technologies: ['Laravel', 'PHP', 'Livewire', 'Alpine.js', 'Tailwind CSS', 'MySQL'],
    outcomes: 'Unified the internship lifecycle into one platform and automated digital ID card and certificate generation.',
    github_url: 'https://github.com/agustylabdanayoga25/internship-pal',
    live_url: null,
    is_featured: true,
  },
  {
    title: 'Dua Sisi Laundry — Cloud POS & Production Pipeline System',
    slug: 'duasisi-pos',
    business_domain: 'Retail Cloud POS & Operations',
    problem_addressed:
      'Managing walk-in orders, multi-stage laundry production, shift cash reconciliation, and customer updates manually led to tracking gaps between shifts.',
    personal_contribution:
      'Designed and built the full-stack POS interface, Kanban production board, shift handover workflow, Bluetooth thermal printing, and customer order-tracking portal.',
    technologies: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'REST API'],
    outcomes: 'Replaced paper tickets with a digital POS, shift cash tracking, WhatsApp e-receipts, and self-service order lookup.',
    github_url: 'https://github.com/roqueforti/duasisi-pos',
    live_url: null,
    is_featured: true,
  },
];

export const DEFAULT_PREFERENCES: UserPreferences = {
  target_country: 'Indonesia',
  allowed_employment_types: ['freelance', 'contract', 'part_time'],
  excluded_employment_types: ['full_time', 'onsite'],
  remote_only: true,
  include_unclear_location: true,
  include_unpaid_budgets: true,
  include_undisclosed_budgets: true,
  include_negotiable_budgets: true,
  min_budget_usd: null,
  preferred_currency: 'USD',
  show_usd_estimate: true,
  timezone: 'Asia/Jakarta',
  match_weights: {
    technical_skills: 30,
    relevant_experience: 25,
    job_responsibilities: 20,
    seniority_compatibility: 10,
    location_eligibility: 10,
    employment_type: 5,
  },
  match_thresholds: {
    excellent: 90,
    strong: 75,
    potential: 60,
    low: 40,
  },
  ai_provider: process.env.AI_PROVIDER || 'gemini',
  ai_model: process.env.AI_MODEL || 'gemini-2.5-flash',
  notifications_enabled: true,
  min_notification_score: 75,
  notification_frequency: 'realtime',
  quiet_hours_start: '23:00',
  quiet_hours_end: '07:00',
};

export function computeProfileCompleteness(params: {
  summary: string;
  skillsCount: number;
  experiencesCount: number;
  projectsCount: number;
  preferredRolesCount: number;
}): number {
  let score = 20; // Base identity & positioning
  if (params.summary.trim().length >= 40) score += 20;
  if (params.skillsCount >= 8) score += 20;
  else if (params.skillsCount > 0) score += 10;
  if (params.experiencesCount >= 1) score += 15;
  if (params.projectsCount >= 3) score += 15;
  else if (params.projectsCount > 0) score += 8;
  if (params.preferredRolesCount >= 1) score += 10;
  return Math.min(100, score);
}

export function computeProfileFingerprint(profile: RadarProfile): string {
  const payload = {
    primary_role: profile.primary_role,
    positioning: profile.positioning,
    summary: profile.summary,
    skills: profile.skills.map((s) => `${s.name}:${s.proficiency}`).sort(),
    experiences: profile.experiences.map((e) => `${e.company}:${e.role}:${e.description}`),
    projects: profile.portfolio_projects.map(
      (p) => `${p.title}:${p.personal_contribution}:${p.technologies.join(',')}`
    ),
    weights: profile.preferences.match_weights,
    thresholds: profile.preferences.match_thresholds,
    allowed_types: profile.preferences.allowed_employment_types,
    target_country: profile.preferences.target_country,
  };
  return crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex').slice(0, 16);
}

/**
 * Ensures the authorized single-user has a complete, seeded profile in PostgreSQL.
 */
export async function ensureAndLoadRadarProfile(user: User): Promise<RadarProfile> {
  const admin = getRadarAdminClient();
  const email = (user.email || 'budiarto3788@gmail.com').toLowerCase();

  const { data: existingProfile } = await admin
    .from('profiles')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle();

  let profileId = existingProfile?.id as string | undefined;

  if (!profileId) {
    const initialSummary =
      'Full-Stack Web Developer experienced in building enterprise HRIS and internal business systems at PT PAL Indonesia, data dashboards, and AI-powered applications using Next.js, TypeScript, Laravel, SQL, and Python.';

    const completeness = computeProfileCompleteness({
      summary: initialSummary,
      skillsCount: INITIAL_VERIFIED_SKILLS.length,
      experiencesCount: INITIAL_VERIFIED_EXPERIENCES.length,
      projectsCount: INITIAL_VERIFIED_PROJECTS.length,
      preferredRolesCount: 4,
    });

    const { data: created, error: createErr } = await admin
      .from('profiles')
      .insert({
        user_id: user.id,
        email,
        full_name: 'Hilman Zahrawa',
        primary_role: 'Full-Stack Web Developer',
        positioning:
          'Business-oriented web application development, enterprise systems, internal tools, and AI-powered applications.',
        summary: initialSummary,
        portfolio_url: 'https://hilmanzahrawa.vercel.app/',
        github_url: 'https://github.com/roqueforti',
        linkedin_url: 'https://linkedin.com/in/hilmanzahrawa',
        location_country: 'Indonesia',
        timezone: 'Asia/Jakarta',
        preferred_roles: [
          'Full-Stack Web Developer',
          'Next.js Developer',
          'Laravel Developer',
          'AI Application Developer',
        ],
        completeness_score: completeness,
      })
      .select()
      .single();

    if (createErr || !created) {
      throw new Error(`Failed to provision profile: ${createErr?.message || 'unknown error'}`);
    }
    profileId = created.id;

    // Seed preferences
    await admin.from('user_preferences').upsert({
      profile_id: profileId,
      ...DEFAULT_PREFERENCES,
    });

    // Seed verified skills
    for (const s of INITIAL_VERIFIED_SKILLS) {
      const { data: skillRow } = await admin
        .from('skills')
        .upsert({ name: s.name, slug: s.slug, category: s.category }, { onConflict: 'slug' })
        .select('id')
        .single();

      if (skillRow?.id) {
        await admin.from('profile_skills').upsert(
          {
            profile_id: profileId,
            skill_id: skillRow.id,
            proficiency: s.proficiency,
            evidence_note: s.evidence_note,
          },
          { onConflict: 'profile_id,skill_id' }
        );
      }
    }

    // Seed verified experiences
    await admin.from('radar_experiences').insert(
      INITIAL_VERIFIED_EXPERIENCES.map((e) => ({
        profile_id: profileId,
        ...e,
      }))
    );

    // Seed verified portfolio projects
    await admin.from('portfolio_projects').insert(
      INITIAL_VERIFIED_PROJECTS.map((p) => ({
        profile_id: profileId,
        ...p,
      }))
    );
  }

  return loadRadarProfileById(profileId!);
}

export async function loadRadarProfileById(profileId: string): Promise<RadarProfile> {
  const admin = getRadarAdminClient();

  const [
    { data: profile, error: pErr },
    { data: pSkills },
    { data: experiences },
    { data: projects },
    { data: prefs },
  ] = await Promise.all([
    admin.from('profiles').select('*').eq('id', profileId).single(),
    admin
      .from('profile_skills')
      .select('id, skill_id, proficiency, evidence_note, skills(id, name, slug, category)')
      .eq('profile_id', profileId),
    admin.from('radar_experiences').select('*').eq('profile_id', profileId).order('is_current', { ascending: false }),
    admin.from('portfolio_projects').select('*').eq('profile_id', profileId).order('is_featured', { ascending: false }),
    admin.from('user_preferences').select('*').eq('profile_id', profileId).maybeSingle(),
  ]);

  if (pErr || !profile) {
    throw new Error(`Profile not found: ${pErr?.message}`);
  }

  const skills: ProfileSkillItem[] = (pSkills || [])
    .map((ps: Record<string, unknown>) => {
      const sk = ps.skills as { id: string; name: string; slug: string; category: SkillCategory } | null;
      if (!sk) return null;
      return {
        id: ps.id as string,
        skill_id: sk.id,
        name: sk.name,
        slug: sk.slug,
        category: sk.category,
        proficiency: ps.proficiency as 'familiar' | 'working' | 'proficient',
        evidence_note: ps.evidence_note as string | null,
      };
    })
    .filter(Boolean) as ProfileSkillItem[];

  return {
    id: profile.id,
    user_id: profile.user_id,
    email: profile.email,
    full_name: profile.full_name,
    primary_role: profile.primary_role,
    positioning: profile.positioning,
    summary: profile.summary,
    portfolio_url: profile.portfolio_url,
    github_url: profile.github_url,
    linkedin_url: profile.linkedin_url,
    location_country: profile.location_country,
    timezone: profile.timezone,
    preferred_roles: profile.preferred_roles || [],
    completeness_score: profile.completeness_score,
    skills,
    experiences: (experiences || []) as ExperienceItem[],
    portfolio_projects: (projects || []) as PortfolioProjectItem[],
    preferences: (prefs || DEFAULT_PREFERENCES) as UserPreferences,
  };
}
