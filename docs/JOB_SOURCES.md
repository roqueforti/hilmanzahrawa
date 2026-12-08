# Job Source Integrations

Personal Job Radar uses a connector-based architecture (`JobSourceAdapter` in `src/lib/radar/connectors/types.ts`). Every adapter implements `getSourceMetadata()`, `validateConfiguration()`, `fetchJobs()`, `normalizeJob()`, and `getSyncStatus()`.

## Implemented Permitted Sources
1. **Remote OK (`remote-ok`)** — Public JSON API (`https://remoteok.com/api`) with User-Agent header. Interval: 30 minutes.
2. **Remotive (`remotive`)** — Public JSON API (`https://remotive.com/api/remote-jobs?category=software-dev&limit=50`). Interval: 30 minutes.
3. **Jobicy (`jobicy`)** — Public v2 JSON API (`https://jobicy.com/api/v2/remote-jobs?count=50&industry=dev`). Interval: 30 minutes.
4. **We Work Remotely (`we-work-remotely`)** — Public RSS 2.0 feed (`https://weworkremotely.com/categories/remote-programming-jobs.rss`). Interval: 30 minutes.

## Restricted / Manual-Import Sources
5. **Upwork (`upwork`)** — Upwork prohibits unauthorized scraping and restricts GraphQL API access to approved OAuth2 partners. Without `UPWORK_ACCESS_TOKEN`, the adapter stays in **Manual Import** mode via the Job Explorer UI.
6. **LinkedIn Jobs (`linkedin`)** — LinkedIn prohibits unauthenticated scraping and restricts Job Search APIs to approved partners. Supported via **Manual Import** in Job Explorer so listings can be evaluated and tracked compliantly.

## Deduplication Strategy
Duplicates across sources are detected in `findDuplicateCandidate()` (`src/lib/radar/sync.ts`) using:
1. `(source_id, external_id)` for idempotent updates
2. Normalized `canonical_url` (tracking parameters stripped)
3. Normalized `title + company_name`
4. Fuzzy Jaccard description similarity (`>= 0.78`) when titles match

When a cross-source duplicate is found, the canonical job's `attribution_sources` JSONB array is updated to preserve source attribution without creating duplicate dashboard records.
