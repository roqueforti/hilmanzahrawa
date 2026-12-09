import { getRadarAdminClient } from './auth';
import { getAdapterBySlug } from './connectors/registry';
import { normalizeTextToken } from './connectors/types';
import {
  computeFreshnessStatus,
  estimateUsdCompensation,
  evaluateLocationEligibility,
} from './eligibility';
import { logRadar } from './logger';
import { computeProfileFingerprint, loadRadarProfileById } from './profile';
import { evaluateJobWithAI } from './scoring';
import {
  buildJobAlertInlineKeyboard,
  formatJobMatchTelegramMessage,
  isTelegramConfigured,
  isWithinQuietHours,
  sendTelegramMessage,
} from './telegram';
import type { JobSourceRecord, NormalizedJobInput, RadarProfile } from './types';

export interface SyncSourceSummary {
  source_slug: string;
  source_name: string;
  status: 'SUCCESS' | 'PARTIAL' | 'FAILED' | 'SKIPPED';
  jobs_fetched: number;
  new_jobs: number;
  updated_jobs: number;
  duplicate_jobs: number;
  failed_records: number;
  duration_ms: number;
  error?: string;
}

export interface ExistingJobSignature {
  id: string;
  source_id: string;
  external_id: string;
  canonical_url: string;
  normalized_title: string;
  normalized_company: string;
  description: string;
  attribution_sources?: Array<{ source_slug: string; source_name: string; url: string }>;
}

/**
 * Computes Jaccard word similarity on descriptions for fuzzy duplicate matching.
 */
export function descriptionSimilarity(a: string, b: string): number {
  const wordsA = new Set(normalizeTextToken(a).split(' ').filter((w) => w.length > 3));
  const wordsB = new Set(normalizeTextToken(b).split(' ').filter((w) => w.length > 3));
  if (wordsA.size === 0 || wordsB.size === 0) return 0;

  let intersection = 0;
  for (const w of wordsA) {
    if (wordsB.has(w)) intersection++;
  }
  const union = wordsA.size + wordsB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

/**
 * Pure duplicate detector across sources:
 * 1. Exact source_id + external_id (idempotent update)
 * 2. Canonical URL match across sources
 * 3. Normalized title + company match (with high description similarity if company is generic)
 */
export function findDuplicateCandidate(
  candidate: NormalizedJobInput,
  sourceId: string,
  existingJobs: ExistingJobSignature[]
): { match: ExistingJobSignature | null; matchType: 'SAME_SOURCE' | 'CROSS_SOURCE_DUPLICATE' | 'NEW' } {
  const sameSource = existingJobs.find(
    (j) => j.source_id === sourceId && j.external_id === candidate.external_id
  );
  if (sameSource) {
    return { match: sameSource, matchType: 'SAME_SOURCE' };
  }

  const byUrl = existingJobs.find((j) => j.canonical_url === candidate.canonical_url);
  if (byUrl) {
    return { match: byUrl, matchType: 'CROSS_SOURCE_DUPLICATE' };
  }

  const normTitle = normalizeTextToken(candidate.title);
  const normCompany = normalizeTextToken(candidate.company_name);

  const byTitleAndCompany = existingJobs.find(
    (j) =>
      j.normalized_title === normTitle &&
      j.normalized_company === normCompany &&
      normTitle.length > 4 &&
      normCompany.length > 1
  );
  if (byTitleAndCompany) {
    return { match: byTitleAndCompany, matchType: 'CROSS_SOURCE_DUPLICATE' };
  }

  const byFuzzyDesc = existingJobs.find(
    (j) =>
      j.normalized_title === normTitle &&
      descriptionSimilarity(j.description, candidate.description) >= 0.78
  );
  if (byFuzzyDesc) {
    return { match: byFuzzyDesc, matchType: 'CROSS_SOURCE_DUPLICATE' };
  }

  return { match: null, matchType: 'NEW' };
}

const activeSyncLocks = new Set<string>();

export async function syncAllSources(params: {
  profile: RadarProfile;
  triggerType?: 'MANUAL' | 'SCHEDULED';
  sourceSlug?: string;
}): Promise<SyncSourceSummary[]> {
  const admin = getRadarAdminClient();
  let query = admin.from('job_sources').select('*').order('name');
  if (params.sourceSlug) {
    query = query.eq('slug', params.sourceSlug);
  } else {
    query = query.eq('is_enabled', true);
  }

  const { data: sources, error } = await query;
  if (error || !sources) {
    throw new Error(`Failed to load job sources: ${error?.message}`);
  }

  const summaries: SyncSourceSummary[] = [];
  for (const src of sources as JobSourceRecord[]) {
    const summary = await syncSingleSource({
      source: src,
      profile: params.profile,
      triggerType: params.triggerType || 'MANUAL',
    });
    summaries.push(summary);
  }
  return summaries;
}

export async function syncSingleSource(params: {
  source: JobSourceRecord;
  profile: RadarProfile;
  triggerType: 'MANUAL' | 'SCHEDULED';
}): Promise<SyncSourceSummary> {
  const { source, profile, triggerType } = params;
  const startedAt = Date.now();

  if (activeSyncLocks.has(source.slug)) {
    return {
      source_slug: source.slug,
      source_name: source.name,
      status: 'SKIPPED',
      jobs_fetched: 0,
      new_jobs: 0,
      updated_jobs: 0,
      duplicate_jobs: 0,
      failed_records: 0,
      duration_ms: 0,
      error: 'Sync already in progress for this source',
    };
  }

  // Respect source-specific interval for scheduled syncs
  if (triggerType === 'SCHEDULED' && source.last_sync_at) {
    const minsSinceLast = (Date.now() - new Date(source.last_sync_at).getTime()) / 60_000;
    if (minsSinceLast < Math.max(5, source.sync_interval_minutes - 2)) {
      return {
        source_slug: source.slug,
        source_name: source.name,
        status: 'SKIPPED',
        jobs_fetched: 0,
        new_jobs: 0,
        updated_jobs: 0,
        duplicate_jobs: 0,
        failed_records: 0,
        duration_ms: 0,
        error: `Skipped: synced ${Math.round(minsSinceLast)}m ago (interval: ${source.sync_interval_minutes}m)`,
      };
    }
  }

  activeSyncLocks.add(source.slug);
  const admin = getRadarAdminClient();

  const { data: logRow } = await admin
    .from('source_sync_logs')
    .insert({
      source_id: source.id,
      status: 'RUNNING',
      trigger_type: triggerType,
    })
    .select('id')
    .single();

  let jobsFetched = 0;
  let newJobs = 0;
  let updatedJobs = 0;
  let duplicateJobs = 0;
  let failedRecords = 0;

  try {
    const adapter = getAdapterBySlug(source.slug);
    if (!adapter) {
      throw new Error(`No adapter registered for source "${source.slug}"`);
    }

    const configCheck = await adapter.validateConfiguration();
    if (!configCheck.valid) {
      await admin
        .from('job_sources')
        .update({ last_sync_at: new Date().toISOString(), last_error: configCheck.reason || null })
        .eq('id', source.id);

      const duration = Date.now() - startedAt;
      if (logRow?.id) {
        await admin
          .from('source_sync_logs')
          .update({
            status: 'SKIPPED',
            duration_ms: duration,
            error_message: configCheck.reason || 'Source pending configuration',
            completed_at: new Date().toISOString(),
          })
          .eq('id', logRow.id);
      }
      return {
        source_slug: source.slug,
        source_name: source.name,
        status: 'SKIPPED',
        jobs_fetched: 0,
        new_jobs: 0,
        updated_jobs: 0,
        duplicate_jobs: 0,
        failed_records: 0,
        duration_ms: duration,
        error: configCheck.reason,
      };
    }

    const rawItems = await adapter.fetchJobs();
    jobsFetched = rawItems.length;

    // Load recent canonical jobs for deduplication
    const { data: existingRows } = await admin
      .from('jobs')
      .select(
        'id, source_id, external_id, canonical_url, normalized_title, normalized_company, description, attribution_sources'
      )
      .eq('is_duplicate', false)
      .order('first_seen_at', { ascending: false })
      .limit(1500);

    const existingPool: ExistingJobSignature[] = (existingRows || []) as ExistingJobSignature[];
    const fingerprint = computeProfileFingerprint(profile);

    for (const raw of rawItems) {
      try {
        const normalized = adapter.normalizeJob(raw);
        if (!normalized) {
          failedRecords++;
          continue;
        }

        const dedupe = findDuplicateCandidate(normalized, source.id, existingPool);
        const eligibility = evaluateLocationEligibility({
          work_arrangement: normalized.work_arrangement,
          location_text: normalized.location_text,
          description: normalized.description,
          eligible_countries: normalized.eligible_countries,
          excluded_countries: normalized.excluded_countries,
          target_country: profile.preferences.target_country,
        });

        const freshness = computeFreshnessStatus(normalized.published_at, false);
        const usdEst = estimateUsdCompensation(
          normalized.salary_min,
          normalized.salary_max,
          normalized.salary_currency
        );

        const nowIso = new Date().toISOString();

        if (dedupe.matchType === 'CROSS_SOURCE_DUPLICATE' && dedupe.match) {
          duplicateJobs++;
          // Preserve attribution on canonical job without creating duplicate dashboard rows
          const prevAttr = Array.isArray(dedupe.match.attribution_sources)
            ? dedupe.match.attribution_sources
            : [];
          const hasAttr = prevAttr.some((a) => a.source_slug === source.slug);
          const nextAttr = hasAttr
            ? prevAttr
            : [...prevAttr, { source_slug: source.slug, source_name: source.name, url: normalized.source_url }];

          await admin
            .from('jobs')
            .update({
              last_seen_at: nowIso,
              last_verified_active_at: nowIso,
              attribution_sources: nextAttr,
            })
            .eq('id', dedupe.match.id);
          continue;
        }

        if (dedupe.matchType === 'SAME_SOURCE' && dedupe.match) {
          updatedJobs++;
          await admin
            .from('jobs')
            .update({
              title: normalized.title,
              description: normalized.description,
              location_text: normalized.location_text,
              location_restriction_status: eligibility.status,
              eligibility_reasons: eligibility.reasons,
              freshness_status: freshness,
              last_seen_at: nowIso,
              fetched_at: nowIso,
              last_verified_active_at: nowIso,
            })
            .eq('id', dedupe.match.id);
          continue;
        }

        // Insert new canonical job
        const { data: insertedJob, error: insErr } = await admin
          .from('jobs')
          .insert({
            source_id: source.id,
            external_id: normalized.external_id,
            is_duplicate: false,
            title: normalized.title,
            normalized_title: normalizeTextToken(normalized.title),
            company_name: normalized.company_name,
            normalized_company: normalizeTextToken(normalized.company_name),
            company_url: normalized.company_url || null,
            source_url: normalized.source_url,
            canonical_url: normalized.canonical_url,
            description: normalized.description,
            description_html: normalized.description_html || null,
            employment_type: normalized.employment_type,
            work_arrangement: normalized.work_arrangement,
            location_text: normalized.location_text,
            eligible_countries: normalized.eligible_countries,
            excluded_countries: normalized.excluded_countries,
            location_restriction_status: eligibility.status,
            eligibility_reasons: eligibility.reasons,
            timezone_requirements: eligibility.timezoneRequirements,
            work_authorization_required: eligibility.workAuthorizationRequired,
            salary_min: normalized.salary_min ?? null,
            salary_max: normalized.salary_max ?? null,
            salary_currency: normalized.salary_currency || null,
            compensation_type: normalized.compensation_type,
            budget_disclosed: normalized.budget_disclosed,
            estimated_usd_min: usdEst.usdMin,
            estimated_usd_max: usdEst.usdMax,
            experience_level: normalized.experience_level || 'unspecified',
            required_skills: normalized.required_skills,
            preferred_skills: normalized.preferred_skills,
            published_at: normalized.published_at || null,
            first_seen_at: nowIso,
            last_seen_at: nowIso,
            fetched_at: nowIso,
            last_verified_active_at: nowIso,
            freshness_status: freshness,
            job_status: 'ACTIVE',
            attribution_sources: [
              { source_slug: source.slug, source_name: source.name, url: normalized.source_url },
            ],
            raw_payload: normalized.raw_payload,
          })
          .select('id')
          .single();

        if (insErr || !insertedJob) {
          failedRecords++;
          continue;
        }

        newJobs++;
        existingPool.unshift({
          id: insertedJob.id,
          source_id: source.id,
          external_id: normalized.external_id,
          canonical_url: normalized.canonical_url,
          normalized_title: normalizeTextToken(normalized.title),
          normalized_company: normalizeTextToken(normalized.company_name),
          description: normalized.description,
          attribution_sources: [
            { source_slug: source.slug, source_name: source.name, url: normalized.source_url },
          ],
        });

        // Insert job_skills
        if (normalized.required_skills.length > 0) {
          await admin.from('job_skills').upsert(
            normalized.required_skills.map((skill) => ({
              job_id: insertedJob.id,
              skill_name: skill,
              is_required: true,
            })),
            { onConflict: 'job_id,skill_name' }
          );
        }

        // Run AI/deterministic evaluation (never loses job record on failure)
        try {
          const { analysis, providerUsed } = await evaluateJobWithAI({
            job: normalized,
            eligibility,
            profile,
          });

          await admin.from('job_matches').upsert(
            {
              job_id: insertedJob.id,
              profile_id: profile.id,
              profile_fingerprint: fingerprint,
              analysis_status: 'COMPLETED',
              ...analysis,
              ai_provider_used: providerUsed,
              analyzed_at: new Date().toISOString(),
            },
            { onConflict: 'job_id,profile_id' }
          );

          // In-app notification for high matches (if eligible and enabled)
          if (
            profile.preferences.notifications_enabled &&
            eligibility.status !== 'INELIGIBLE' &&
            analysis.match_score >= profile.preferences.min_notification_score
          ) {
            const notifType =
              analysis.match_score >= profile.preferences.match_thresholds.excellent
                ? 'EXCELLENT_MATCH'
                : 'STRONG_MATCH';
            const dedupeKey = `match:${profile.id}:${insertedJob.id}`;
            const { data: insertedNotif } = await admin
              .from('notifications')
              .upsert(
                {
                  profile_id: profile.id,
                  job_id: insertedJob.id,
                  notification_type: notifType,
                  title: `${analysis.match_score}% Match: ${normalized.title}`,
                  message: `${normalized.company_name} via ${source.name} (${eligibility.status})`,
                  dedupe_key: dedupeKey,
                },
                { onConflict: 'dedupe_key', ignoreDuplicates: true }
              )
              .select('id');

            if (
              insertedNotif &&
              insertedNotif.length > 0 &&
              isTelegramConfigured() &&
              !isWithinQuietHours(
                profile.preferences.quiet_hours_start,
                profile.preferences.quiet_hours_end,
                profile.preferences.timezone
              )
            ) {
              const compText = normalized.salary_min
                ? `${normalized.salary_currency || 'USD'} ${normalized.salary_min}${normalized.salary_max ? `–${normalized.salary_max}` : ''} (${normalized.compensation_type})`
                : normalized.compensation_type;
              const tgResult = await sendTelegramMessage(
                formatJobMatchTelegramMessage({
                  jobId: insertedJob.id,
                  title: normalized.title,
                  companyName: normalized.company_name,
                  sourceName: source.name,
                  sourceUrl: normalized.source_url,
                  employmentType: normalized.employment_type,
                  locationStatus: eligibility.status,
                  compensationText: compText,
                  matchScore: analysis.match_score,
                  matchCategory: analysis.match_category,
                  matchingSkills: analysis.matching_skills,
                }),
                buildJobAlertInlineKeyboard(insertedJob.id)
              );
              if (!tgResult.ok) {
                logRadar('warn', 'Telegram notification failed', {
                  error: tgResult.error,
                  jobId: insertedJob.id,
                });
              }
            }
          }
        } catch (aiErr) {
          await admin.from('job_matches').upsert(
            {
              job_id: insertedJob.id,
              profile_id: profile.id,
              profile_fingerprint: fingerprint,
              analysis_status: 'PENDING',
              ai_error: aiErr instanceof Error ? aiErr.message : 'AI analysis deferred',
            },
            { onConflict: 'job_id,profile_id' }
          );
        }
      } catch {
        failedRecords++;
      }
    }

    const duration = Date.now() - startedAt;
    const status = failedRecords > 0 && newJobs + updatedJobs === 0 ? 'PARTIAL' : 'SUCCESS';
    const nowIso = new Date().toISOString();

    await admin
      .from('job_sources')
      .update({ last_sync_at: nowIso, last_success_at: nowIso, last_error: null })
      .eq('id', source.id);

    if (logRow?.id) {
      await admin
        .from('source_sync_logs')
        .update({
          status,
          jobs_fetched: jobsFetched,
          new_jobs: newJobs,
          updated_jobs: updatedJobs,
          duplicate_jobs: duplicateJobs,
          failed_records: failedRecords,
          duration_ms: duration,
          completed_at: nowIso,
        })
        .eq('id', logRow.id);
    }

    return {
      source_slug: source.slug,
      source_name: source.name,
      status,
      jobs_fetched: jobsFetched,
      new_jobs: newJobs,
      updated_jobs: updatedJobs,
      duplicate_jobs: duplicateJobs,
      failed_records: failedRecords,
      duration_ms: duration,
    };
  } catch (err) {
    const duration = Date.now() - startedAt;
    const errMsg = err instanceof Error ? err.message : 'Unknown sync error';
    logRadar('error', 'source_sync_failed', { source: source.slug, error: errMsg });

    await admin
      .from('job_sources')
      .update({ last_sync_at: new Date().toISOString(), last_error: errMsg })
      .eq('id', source.id);

    if (logRow?.id) {
      await admin
        .from('source_sync_logs')
        .update({
          status: 'FAILED',
          jobs_fetched: jobsFetched,
          new_jobs: newJobs,
          updated_jobs: updatedJobs,
          duplicate_jobs: duplicateJobs,
          failed_records: failedRecords,
          duration_ms: duration,
          error_message: errMsg,
          completed_at: new Date().toISOString(),
        })
        .eq('id', logRow.id);
    }

    await admin.from('notifications').upsert(
      {
        profile_id: profile.id,
        source_id: source.id,
        notification_type: 'SYNC_FAILED',
        title: `Sync Failed: ${source.name}`,
        message: errMsg,
        dedupe_key: `sync_fail:${source.id}:${new Date().toISOString().slice(0, 13)}`,
      },
      { onConflict: 'dedupe_key' }
    );

    return {
      source_slug: source.slug,
      source_name: source.name,
      status: 'FAILED',
      jobs_fetched: jobsFetched,
      new_jobs: newJobs,
      updated_jobs: updatedJobs,
      duplicate_jobs: duplicateJobs,
      failed_records: failedRecords,
      duration_ms: duration,
      error: errMsg,
    };
  } finally {
    activeSyncLocks.delete(source.slug);
  }
}

export async function reanalyzeJobsForProfile(profile: RadarProfile, limit = 100): Promise<number> {
  const admin = getRadarAdminClient();
  const fingerprint = computeProfileFingerprint(profile);

  const { data: jobs } = await admin
    .from('jobs')
    .select('*')
    .eq('is_duplicate', false)
    .eq('job_status', 'ACTIVE')
    .order('first_seen_at', { ascending: false })
    .limit(limit);

  if (!jobs || jobs.length === 0) return 0;

  let updated = 0;
  for (const job of jobs) {
    const eligibility = evaluateLocationEligibility({
      work_arrangement: job.work_arrangement,
      location_text: job.location_text,
      description: job.description,
      eligible_countries: job.eligible_countries || [],
      excluded_countries: job.excluded_countries || [],
      target_country: profile.preferences.target_country,
    });

    const { analysis, providerUsed } = await evaluateJobWithAI({
      job,
      eligibility,
      profile,
    });

    await admin.from('job_matches').upsert(
      {
        job_id: job.id,
        profile_id: profile.id,
        profile_fingerprint: fingerprint,
        analysis_status: 'COMPLETED',
        ...analysis,
        ai_provider_used: providerUsed,
        analyzed_at: new Date().toISOString(),
      },
      { onConflict: 'job_id,profile_id' }
    );
    updated++;
  }

  return updated;
}
