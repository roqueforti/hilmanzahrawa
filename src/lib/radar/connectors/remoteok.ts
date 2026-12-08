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

interface RemoteOkRawJob {
  id?: string | number;
  slug?: string;
  epoch?: number;
  date?: string;
  company?: string;
  company_logo?: string;
  position?: string;
  tags?: string[];
  description?: string;
  location?: string;
  salary_min?: number;
  salary_max?: number;
  url?: string;
  apply_url?: string;
}

export class RemoteOkAdapter implements JobSourceAdapter {
  getSourceMetadata() {
    return {
      name: 'Remote OK',
      slug: 'remote-ok',
      source_type: 'API' as const,
      base_url: 'https://remoteok.com/api',
      integration_method: 'Public JSON API',
      sync_interval_minutes: 30,
      rate_limit_info: 'Public JSON feed; 30-min sync interval with User-Agent',
    };
  }

  async validateConfiguration() {
    return { valid: true };
  }

  async fetchJobs(): Promise<unknown[]> {
    const res = await fetchWithRetry('https://remoteok.com/api', { timeoutMs: 12_000 });
    if (!res.ok) {
      throw new Error(`Remote OK API responded with HTTP ${res.status}`);
    }
    const data = await res.json();
    if (!Array.isArray(data)) return [];
    // Index 0 in RemoteOK API is metadata/legal notice without `position`
    return data.filter((item) => item && typeof item === 'object' && 'position' in item).slice(0, 60);
  }

  normalizeJob(raw: unknown): NormalizedJobInput | null {
    const item = raw as RemoteOkRawJob;
    if (!item?.id || !item?.position || !item?.url) return null;

    const description = stripHtml(item.description || '');
    const tags = Array.isArray(item.tags) ? item.tags : [];
    const locationText = item.location || 'Remote';
    const employmentType = inferEmploymentType(tags.join(' '), `${item.position} ${description}`);
    const comp = inferCompensation({
      min: item.salary_min && item.salary_min > 0 ? item.salary_min : null,
      max: item.salary_max && item.salary_max > 0 ? item.salary_max : null,
      currency: 'USD',
      salaryText: description.slice(0, 400),
    });

    const sourceUrl = item.url.startsWith('http') ? item.url : `https://remoteok.com${item.url}`;

    return {
      external_id: String(item.id),
      title: item.position.trim(),
      company_name: (item.company || 'Confidential').trim(),
      company_url: null,
      source_url: sourceUrl,
      canonical_url: normalizeUrl(sourceUrl),
      description: description || item.position,
      description_html: item.description || null,
      employment_type: employmentType,
      work_arrangement: 'remote',
      location_text: locationText,
      eligible_countries: [],
      excluded_countries: [],
      ...comp,
      experience_level: 'unspecified',
      required_skills: extractSkillsFromText(`${item.position} ${description}`, tags),
      preferred_skills: [],
      published_at: item.date || (item.epoch ? new Date(item.epoch * 1000).toISOString() : null),
      expires_at: null,
      raw_payload: item as unknown as Record<string, unknown>,
    };
  }

  getSyncStatus() {
    return { supported: true, notes: 'Public Remote OK JSON API active' };
  }
}
