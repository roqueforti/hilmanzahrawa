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

interface WwrRssItem {
  guid: string;
  title: string;
  link: string;
  pubDate: string;
  description: string;
  region?: string;
}

function extractTag(xml: string, tag: string): string {
  const regex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const match = xml.match(regex);
  if (!match) return '';
  return match[1].replace(/^<!\[CDATA\[/, '').replace(/\]\]>$/, '').trim();
}

export class WeWorkRemotelyAdapter implements JobSourceAdapter {
  getSourceMetadata() {
    return {
      name: 'We Work Remotely',
      slug: 'we-work-remotely',
      source_type: 'RSS' as const,
      base_url: 'https://weworkremotely.com/categories/remote-programming-jobs.rss',
      integration_method: 'Public RSS 2.0 Feed',
      sync_interval_minutes: 30,
      rate_limit_info: 'Standard RSS feed polling',
    };
  }

  async validateConfiguration() {
    return { valid: true };
  }

  async fetchJobs(): Promise<unknown[]> {
    const res = await fetchWithRetry(
      'https://weworkremotely.com/categories/remote-programming-jobs.rss',
      { timeoutMs: 12_000 }
    );
    if (!res.ok) {
      throw new Error(`We Work Remotely RSS responded with HTTP ${res.status}`);
    }
    const xml = await res.text();
    const itemMatches = xml.match(/<item>[\s\S]*?<\/item>/gi) || [];

    return itemMatches.slice(0, 50).map((itemXml): WwrRssItem => ({
      guid: extractTag(itemXml, 'guid') || extractTag(itemXml, 'link'),
      title: extractTag(itemXml, 'title'),
      link: extractTag(itemXml, 'link'),
      pubDate: extractTag(itemXml, 'pubDate'),
      description: extractTag(itemXml, 'description'),
      region: extractTag(itemXml, 'region'),
    }));
  }

  normalizeJob(raw: unknown): NormalizedJobInput | null {
    const item = raw as WwrRssItem;
    if (!item?.title || !item?.link) return null;

    // WWR RSS titles are formatted as "Company Name: Job Title"
    const colonIdx = item.title.indexOf(':');
    const companyName = colonIdx > 0 ? item.title.slice(0, colonIdx).trim() : 'Confidential';
    const jobTitle = colonIdx > 0 ? item.title.slice(colonIdx + 1).trim() : item.title.trim();

    const description = stripHtml(item.description || '');
    const locationText = item.region || 'Remote';
    const employmentType = inferEmploymentType('', `${jobTitle} ${description}`);
    const comp = inferCompensation({ salaryText: description.slice(0, 500) });

    return {
      external_id: item.guid || item.link,
      title: jobTitle,
      company_name: companyName,
      company_url: null,
      source_url: item.link,
      canonical_url: normalizeUrl(item.link),
      description: description || jobTitle,
      description_html: item.description || null,
      employment_type: employmentType,
      work_arrangement: 'remote',
      location_text: locationText,
      eligible_countries: [],
      excluded_countries: [],
      ...comp,
      experience_level: 'unspecified',
      required_skills: extractSkillsFromText(`${jobTitle} ${description}`),
      preferred_skills: [],
      published_at: item.pubDate ? new Date(item.pubDate).toISOString() : null,
      expires_at: null,
      raw_payload: item as unknown as Record<string, unknown>,
    };
  }

  getSyncStatus() {
    return { supported: true, notes: 'Public We Work Remotely RSS feed active' };
  }
}
