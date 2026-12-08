import type {
  CompensationType,
  EmploymentType,
  NormalizedJobInput,
  SourceType,
  WorkArrangement,
} from '../types';

export interface SourceMetadata {
  name: string;
  slug: string;
  source_type: SourceType;
  base_url: string;
  integration_method: string;
  sync_interval_minutes: number;
  rate_limit_info: string;
  requires_manual_import?: boolean;
}

export interface AdapterValidationResult {
  valid: boolean;
  reason?: string;
}

export interface JobSourceAdapter {
  getSourceMetadata(): SourceMetadata;
  validateConfiguration(): Promise<AdapterValidationResult>;
  fetchJobs(): Promise<unknown[]>;
  normalizeJob(raw: unknown): NormalizedJobInput | null;
  getSyncStatus(): {
    supported: boolean;
    notes: string;
  };
}

export function stripHtml(html: string): string {
  if (!html) return '';
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<\/(p|div|li|h[1-6]|br|tr)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

export function normalizeUrl(rawUrl: string): string {
  try {
    const u = new URL(rawUrl.trim());
    // Strip common tracking params for canonical deduplication
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'ref'].forEach((p) =>
      u.searchParams.delete(p)
    );
    return u.toString().replace(/\/$/, '');
  } catch {
    return rawUrl.trim();
  }
}

export function normalizeTextToken(text: string): string {
  return (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function inferEmploymentType(rawType: string, titleAndDesc: string): EmploymentType {
  const combined = `${rawType} ${titleAndDesc}`.toLowerCase();
  if (/\bfreelance\b/.test(combined)) return 'freelance';
  if (/\bcontract(or)?\b|\bb2b\b|\bproject[- ]based\b/.test(combined)) return 'contract';
  if (/\bpart[- ]?time\b/.test(combined)) return 'part_time';
  if (/\bfull[- ]?time\b|\bpermanent\b/.test(combined)) return 'full_time';
  if (/\bintern(ship)?\b/.test(combined)) return 'internship';
  return 'unknown';
}

export function inferWorkArrangement(locationText: string, description: string): WorkArrangement {
  const combined = `${locationText} ${description}`.toLowerCase();
  if (/\bon-?site\b|\bin-?office\b|\brelocation required\b/.test(combined)) return 'onsite';
  if (/\bhybrid\b/.test(combined)) return 'hybrid';
  if (/\bremote\b|\banywhere\b|\bworldwide\b|\bwfa\b/.test(combined)) return 'remote';
  return 'unknown';
}

const KNOWN_TECH_KEYWORDS = [
  'Next.js',
  'React',
  'TypeScript',
  'JavaScript',
  'Tailwind CSS',
  'Laravel',
  'PHP',
  'Node.js',
  'Python',
  'PostgreSQL',
  'MySQL',
  'SQL',
  'Supabase',
  'Prisma',
  'REST API',
  'GraphQL',
  'Docker',
  'Figma',
  'NLP',
  'Power BI',
  'Looker Studio',
  'Alpine.js',
  'Inertia.js',
  'Vue',
  'Angular',
  'AWS',
];

export function extractSkillsFromText(text: string, tags: string[] = []): string[] {
  const found = new Set<string>();
  for (const tag of tags) {
    const clean = tag.trim();
    if (clean && clean.length <= 40) found.add(clean);
  }
  const lower = text.toLowerCase();
  for (const kw of KNOWN_TECH_KEYWORDS) {
    const escaped = kw.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
    if (regex.test(lower)) found.add(kw);
  }
  return Array.from(found).slice(0, 20);
}

export function inferCompensation(params: {
  min?: number | null;
  max?: number | null;
  currency?: string | null;
  salaryText?: string;
}): {
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string | null;
  compensation_type: CompensationType;
  budget_disclosed: boolean;
} {
  const text = (params.salaryText || '').toLowerCase();
  if (/\bunpaid\b|\bvolunteer\b/.test(text)) {
    return {
      salary_min: 0,
      salary_max: 0,
      salary_currency: params.currency || 'USD',
      compensation_type: 'unpaid',
      budget_disclosed: true,
    };
  }
  if (/\bnegotiable\b|\bcompetitive\b|\bdoe\b/.test(text) && !params.min && !params.max) {
    return {
      salary_min: null,
      salary_max: null,
      salary_currency: params.currency || null,
      compensation_type: 'negotiable',
      budget_disclosed: false,
    };
  }

  const hasNumbers = typeof params.min === 'number' || typeof params.max === 'number';
  if (!hasNumbers) {
    return {
      salary_min: null,
      salary_max: null,
      salary_currency: null,
      compensation_type: 'undisclosed',
      budget_disclosed: false,
    };
  }

  let compType: CompensationType = 'annual';
  if (/\bhour|\/hr\b|\bhr\b/.test(text) || ((params.max || params.min || 0) <= 250 && (params.max || params.min || 0) > 0)) {
    compType = 'hourly';
  } else if (/\bmonth|\/mo\b/.test(text)) {
    compType = 'monthly';
  } else if (/\bfixed\b|\bproject\b/.test(text)) {
    compType = 'fixed_price';
  }

  return {
    salary_min: params.min ?? null,
    salary_max: params.max ?? params.min ?? null,
    salary_currency: (params.currency || 'USD').toUpperCase(),
    compensation_type: compType,
    budget_disclosed: true,
  };
}

export async function fetchWithRetry(
  url: string,
  options: RequestInit & { timeoutMs?: number } = {},
  retries = 2
): Promise<Response> {
  const timeoutMs = options.timeoutMs ?? 12_000;
  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          Accept: 'application/json, application/xml, text/xml, */*',
          'User-Agent': 'PersonalJobRadar/1.0 (https://hilmanzahrawa.vercel.app)',
          ...(options.headers || {}),
        },
      });
      clearTimeout(timer);

      if (res.status === 429 || res.status >= 500) {
        if (attempt < retries) {
          await new Promise((r) => setTimeout(r, 800 * Math.pow(2, attempt)));
          continue;
        }
      }
      return res;
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 800 * Math.pow(2, attempt)));
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Network request failed');
}
