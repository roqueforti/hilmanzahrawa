import type { NormalizedJobInput } from '../types';
import {
  extractSkillsFromText,
  fetchWithRetry,
  inferCompensation,
  inferEmploymentType,
  normalizeUrl,
  stripHtml,
  type JobSourceAdapter,
} from './types';

interface RemotiveRawJob {
  id?: number;
  url?: string;
  title?: string;
  company_name?: string;
  category?: string;
  tags?: string[];
  job_type?: string;
  publication_date?: string;
  candidate_required_location?: string;
  salary?: string;
  description?: string;
}

export class RemotiveAdapter implements JobSourceAdapter {
  getSourceMetadata() {
    return {
      name: 'Remotive',
      slug: 'remotive',
      source_type: 'API' as const,
      base_url: 'https://remotive.com/api/remote-jobs',
      integration_method: 'Public JSON API (category=software-dev)',
      sync_interval_minutes: 30,
      rate_limit_info: 'Remotive public API; throttled to 30-min intervals',
    };
  }

  async validateConfiguration() {
    return { valid: true };
  }

  async fetchJobs(): Promise<unknown[]> {
    const res = await fetchWithRetry(
      'https://remotive.com/api/remote-jobs?category=software-dev&limit=50',
      { timeoutMs: 12_000 }
    );
    if (!res.ok) {
      throw new Error(`Remotive API responded with HTTP ${res.status}`);
    }
    const data = (await res.json()) as { jobs?: RemotiveRawJob[] };
    return Array.isArray(data?.jobs) ? data.jobs : [];
  }

  normalizeJob(raw: unknown): NormalizedJobInput | null {
    const item = raw as RemotiveRawJob;
    if (!item?.id || !item?.title || !item?.url) return null;

    const description = stripHtml(item.description || '');
    const tags = Array.isArray(item.tags) ? item.tags : [];
    const locationText = item.candidate_required_location || 'Remote';
    const employmentType = inferEmploymentType(item.job_type || '', `${item.title} ${description}`);

    const salaryMatch = (item.salary || '').match(/([\d,]+)\s*[-–to]*\s*([\d,]*)/);
    const parsedMin = salaryMatch?.[1] ? Number(salaryMatch[1].replace(/,/g, '')) : null;
    const parsedMax = salaryMatch?.[2] ? Number(salaryMatch[2].replace(/,/g, '')) : null;

    const comp = inferCompensation({
      min: parsedMin && !Number.isNaN(parsedMin) ? parsedMin : null,
      max: parsedMax && !Number.isNaN(parsedMax) ? parsedMax : null,
      currency: item.salary?.includes('€') ? 'EUR' : item.salary?.includes('£') ? 'GBP' : 'USD',
      salaryText: item.salary || '',
    });

    return {
      external_id: String(item.id),
      title: item.title.trim(),
      company_name: (item.company_name || 'Confidential').trim(),
      company_url: null,
      source_url: item.url,
      canonical_url: normalizeUrl(item.url),
      description: description || item.title,
      description_html: item.description || null,
      employment_type: employmentType,
      work_arrangement: 'remote',
      location_text: locationText,
      eligible_countries: [],
      excluded_countries: [],
      ...comp,
      experience_level: 'unspecified',
      required_skills: extractSkillsFromText(`${item.title} ${description}`, tags),
      preferred_skills: [],
      published_at: item.publication_date ? new Date(item.publication_date).toISOString() : null,
      expires_at: null,
      raw_payload: item as unknown as Record<string, unknown>,
    };
  }

  getSyncStatus() {
    return { supported: true, notes: 'Public Remotive JSON API active' };
  }
}
