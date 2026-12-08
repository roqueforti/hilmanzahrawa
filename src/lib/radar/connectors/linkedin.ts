import type { NormalizedJobInput } from '../types';
import type { JobSourceAdapter } from './types';

/**
 * LinkedIn Jobs adapter.
 * LinkedIn prohibits unauthorized scraping and restricts Job Search APIs to approved partners.
 * This adapter provides compliant manual job import so Hilman can paste a LinkedIn URL & description
 * into Personal Job Radar for eligibility checking, AI matching, and application tracking.
 */
export class LinkedInAdapter implements JobSourceAdapter {
  getSourceMetadata() {
    return {
      name: 'LinkedIn Jobs (Manual Import)',
      slug: 'linkedin',
      source_type: 'MANUAL' as const,
      base_url: 'https://www.linkedin.com/jobs',
      integration_method: 'Manual job import (unauthenticated scraping prohibited)',
      sync_interval_minutes: 60,
      rate_limit_info: 'Partner API restricted; manual import supported',
      requires_manual_import: true,
    };
  }

  async validateConfiguration() {
    return {
      valid: false,
      reason:
        'LinkedIn does not expose an open unauthenticated job-search API. Use Manual Import in Job Explorer to evaluate LinkedIn listings.',
    };
  }

  async fetchJobs(): Promise<unknown[]> {
    return [];
  }

  normalizeJob(): NormalizedJobInput | null {
    return null;
  }

  getSyncStatus() {
    return {
      supported: false,
      notes: 'Manual import supported; automated scraping disabled for ToS compliance',
    };
  }
}
