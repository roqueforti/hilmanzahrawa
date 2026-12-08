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

interface JobicyRawJob {
  id?: number | string;
  url?: string;
  jobTitle?: string;
  companyName?: string;
  jobType?: string[];
  jobGeo?: string;
  jobLevel?: string;
  jobExcerpt?: string;
  jobDescription?: string;
  pubDate?: string;
  annualSalaryMin?: string | number;
  annualSalaryMax?: string | number;
  salaryCurrency?: string;
}

export class JobicyAdapter implements JobSourceAdapter {
  getSourceMetadata() {
    return {
      name: 'Jobicy',
      slug: 'jobicy',
      source_type: 'API' as const,
      base_url: 'https://jobicy.com/api/v2/remote-jobs',
      integration_method: 'Public JSON v2 API',
      sync_interval_minutes: 30,
      rate_limit_info: 'Jobicy v2 public API; up to 50 jobs per sync',
    };
  }

  async validateConfiguration() {
    return { valid: true };
  }

  async fetchJobs(): Promise<unknown[]> {
    const res = await fetchWithRetry(
      'https://jobicy.com/api/v2/remote-jobs?count=50&industry=dev',
      { timeoutMs: 12_000 }
    );
    if (!res.ok) {
      throw new Error(`Jobicy API responded with HTTP ${res.status}`);
    }
    const data = (await res.json()) as { jobs?: JobicyRawJob[] };
    return Array.isArray(data?.jobs) ? data.jobs : [];
  }

  normalizeJob(raw: unknown): NormalizedJobInput | null {
    const item = raw as JobicyRawJob;
    if (!item?.id || !item?.jobTitle || !item?.url) return null;

    const description = stripHtml(item.jobDescription || item.jobExcerpt || '');
    const rawTypes = Array.isArray(item.jobType) ? item.jobType.join(' ') : '';
    const locationText = item.jobGeo || 'Remote';
    const employmentType = inferEmploymentType(rawTypes, `${item.jobTitle} ${description}`);

    const minNum = item.annualSalaryMin ? Number(item.annualSalaryMin) : null;
    const maxNum = item.annualSalaryMax ? Number(item.annualSalaryMax) : null;

    const comp = inferCompensation({
      min: minNum && !Number.isNaN(minNum) ? minNum : null,
      max: maxNum && !Number.isNaN(maxNum) ? maxNum : null,
      currency: item.salaryCurrency || 'USD',
      salaryText: rawTypes,
    });

    return {
      external_id: String(item.id),
      title: item.jobTitle.trim(),
      company_name: (item.companyName || 'Confidential').trim(),
      company_url: null,
      source_url: item.url,
      canonical_url: normalizeUrl(item.url),
      description: description || item.jobTitle,
      description_html: item.jobDescription || null,
      employment_type: employmentType,
      work_arrangement: 'remote',
      location_text: locationText,
      eligible_countries: [],
      excluded_countries: [],
      ...comp,
      experience_level: item.jobLevel || 'unspecified',
      required_skills: extractSkillsFromText(`${item.jobTitle} ${description}`),
      preferred_skills: [],
      published_at: item.pubDate ? new Date(item.pubDate).toISOString() : null,
      expires_at: null,
      raw_payload: item as unknown as Record<string, unknown>,
    };
  }

  getSyncStatus() {
    return { supported: true, notes: 'Public Jobicy v2 JSON API active' };
  }
}
