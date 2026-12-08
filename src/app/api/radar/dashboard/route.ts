import { NextResponse } from 'next/server';
import { getRadarAdminClient, requireRadarApiAuth } from '@/lib/radar/auth';
import { ensureAndLoadRadarProfile } from '@/lib/radar/profile';

export async function GET() {
  const auth = await requireRadarApiAuth();
  if (!auth.ok) return auth.response;

  const profile = await ensureAndLoadRadarProfile(auth.user);
  const admin = getRadarAdminClient();

  const todayStart = new Date();
  todayStart.setUTCHours(0, 0, 0, 0);

  const [
    { data: jobs },
    { data: savedRows },
    { data: appRows },
    { data: sources },
    { data: latestLogs },
  ] = await Promise.all([
    admin
      .from('jobs')
      .select(
        'id, title, company_name, source_url, employment_type, work_arrangement, location_text, location_restriction_status, salary_min, salary_max, salary_currency, compensation_type, budget_disclosed, required_skills, published_at, first_seen_at, freshness_status, job_status, job_sources(name, slug), job_matches(match_score, match_category, location_eligibility, recommendation, reasoning_summary, matching_skills, missing_skills, relevant_projects), saved_jobs(id, priority), applications(id, application_status)'
      )
      .eq('is_duplicate', false)
      .neq('job_status', 'DISMISSED')
      .order('first_seen_at', { ascending: false })
      .limit(500),
    admin.from('saved_jobs').select('id').eq('profile_id', profile.id),
    admin.from('applications').select('id, application_status').eq('profile_id', profile.id),
    admin.from('job_sources').select('id, name, slug, is_enabled, last_sync_at, last_success_at, last_error'),
    admin
      .from('source_sync_logs')
      .select('id, status, jobs_fetched, new_jobs, started_at, duration_ms, job_sources(name, slug)')
      .order('started_at', { ascending: false })
      .limit(8),
  ]);

  const allJobs = jobs || [];
  const newToday = allJobs.filter((j) => new Date(j.first_seen_at) >= todayStart).length;
  const eligibleJobs = allJobs.filter((j) => j.location_restriction_status === 'ELIGIBLE');
  const unclearJobs = allJobs.filter((j) => j.location_restriction_status === 'UNCLEAR');

  const highMatchJobs = eligibleJobs.filter((j) => {
    const score = j.job_matches?.[0]?.match_score ?? 0;
    return score >= profile.preferences.match_thresholds.strong;
  });

  const activeApps = (appRows || []).filter((a) =>
    ['INTERESTED', 'PREPARING', 'APPLIED', 'INTERVIEW', 'OFFER'].includes(a.application_status)
  ).length;
  const successfulApps = (appRows || []).filter((a) =>
    ['OFFER', 'HIRED'].includes(a.application_status)
  ).length;

  // Match score distribution
  const distribution = {
    excellent: 0,
    strong: 0,
    potential: 0,
    low: 0,
    poor: 0,
  };
  const bySource: Record<string, number> = {};
  const byType: Record<string, number> = {};
  const trendMap: Record<string, number> = {};

  for (const j of allJobs) {
    const score = j.job_matches?.[0]?.match_score ?? 0;
    if (score >= profile.preferences.match_thresholds.excellent) distribution.excellent++;
    else if (score >= profile.preferences.match_thresholds.strong) distribution.strong++;
    else if (score >= profile.preferences.match_thresholds.potential) distribution.potential++;
    else if (score >= profile.preferences.match_thresholds.low) distribution.low++;
    else distribution.poor++;

    const srcObj = Array.isArray(j.job_sources) ? j.job_sources[0] : j.job_sources;
    const srcName = (srcObj as { name?: string } | null)?.name || 'Manual';
    bySource[srcName] = (bySource[srcName] || 0) + 1;

    byType[j.employment_type] = (byType[j.employment_type] || 0) + 1;

    const day = new Date(j.first_seen_at).toISOString().slice(0, 10);
    trendMap[day] = (trendMap[day] || 0) + 1;
  }

  const discoveryTrend = Object.entries(trendMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-14)
    .map(([date, count]) => ({ date, count }));

  // Top recommended eligible jobs (prioritize allowed employment types, then match score)
  const allowedTypes = new Set(profile.preferences.allowed_employment_types);
  const recommended = [...eligibleJobs]
    .sort((a, b) => {
      const aAllowed = allowedTypes.has(a.employment_type as never) ? 1 : 0;
      const bAllowed = allowedTypes.has(b.employment_type as never) ? 1 : 0;
      if (aAllowed !== bAllowed) return bAllowed - aAllowed;
      return (b.job_matches?.[0]?.match_score ?? 0) - (a.job_matches?.[0]?.match_score ?? 0);
    })
    .slice(0, 12);

  const unclearTop = [...unclearJobs]
    .sort((a, b) => (b.job_matches?.[0]?.match_score ?? 0) - (a.job_matches?.[0]?.match_score ?? 0))
    .slice(0, 6);

  return NextResponse.json({
    metrics: {
      total_jobs: allJobs.length,
      new_today: newToday,
      highly_matched: highMatchJobs.length,
      eligible_jobs: eligibleJobs.length,
      unclear_jobs: unclearJobs.length,
      saved_jobs: (savedRows || []).length,
      active_applications: activeApps,
      successful_applications: successfulApps,
    },
    charts: {
      discovery_trend: discoveryTrend,
      score_distribution: distribution,
      by_source: Object.entries(bySource).map(([name, count]) => ({ name, count })),
      by_employment_type: Object.entries(byType).map(([type, count]) => ({ type, count })),
    },
    recommended,
    unclear_opportunities: unclearTop,
    sources: sources || [],
    latest_sync_logs: latestLogs || [],
    profile_completeness: profile.completeness_score,
  });
}
