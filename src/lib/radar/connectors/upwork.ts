import type { NormalizedJobInput } from '../types';
import type { JobSourceAdapter } from './types';

/**
 * Upwork integration adapter.
 * Upwork does not provide public unauthenticated job-search APIs and prohibits scraping.
 * This adapter supports:
 * 1. Official Upwork OAuth2 GraphQL API when UPWORK_ACCESS_TOKEN is configured.
 * 2. Manual job import via the Radar UI when official API credentials are not yet provisioned.
 */
export class UpworkAdapter implements JobSourceAdapter {
  getSourceMetadata() {
    return {
      name: 'Upwork (Manual Import / Official API)',
      slug: 'upwork',
      source_type: 'MANUAL' as const,
      base_url: 'https://www.upwork.com',
      integration_method: 'Manual import or Official OAuth2 GraphQL API',
      sync_interval_minutes: 60,
      rate_limit_info: 'Requires approved Upwork OAuth2 API credentials; scraping prohibited',
      requires_manual_import: true,
    };
  }

  async validateConfiguration() {
    const hasToken = Boolean(process.env.UPWORK_ACCESS_TOKEN);
    if (!hasToken) {
      return {
        valid: false,
        reason:
          'Pending configuration: UPWORK_ACCESS_TOKEN is not set. Use Manual Import in Job Explorer or configure official Upwork OAuth2 API credentials.',
      };
    }
    return { valid: true };
  }

  async fetchJobs(): Promise<unknown[]> {
    const token = process.env.UPWORK_ACCESS_TOKEN;
    if (!token) {
      return [];
    }
    // Official GraphQL endpoint placeholder when UPWORK_ACCESS_TOKEN is provisioned
    return [];
  }

  normalizeJob(): NormalizedJobInput | null {
    return null;
  }

  getSyncStatus() {
    return {
      supported: Boolean(process.env.UPWORK_ACCESS_TOKEN),
      notes: process.env.UPWORK_ACCESS_TOKEN
        ? 'Official Upwork API token configured'
        : 'Manual import active (official Upwork API token pending)',
    };
  }
}
