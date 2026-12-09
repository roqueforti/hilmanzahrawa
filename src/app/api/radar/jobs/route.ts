import { NextResponse } from 'next/server';
import { getRadarAdminClient, requireRadarApiAuth } from '@/lib/radar/auth';
import { normalizeTextToken, normalizeUrl } from '@/lib/radar/connectors/types';
import {
  computeFreshnessStatus,
  estimateUsdCompensation,
  evaluateLocationEligibility,
} from '@/lib/radar/eligibility';
import { computeProfileFingerprint, ensureAndLoadRadarProfile } from '@/lib/radar/profile';
import {
  classifyOrganizationCategory,
  parseOrgCategoryFilter,
} from '@/lib/radar/org-classifier';
import { manualJobImportSchema } from '@/lib/radar/schemas';
import { evaluateJobWithAI } from '@/lib/radar/scoring';

export async function GET(request: Request) {
  const auth = await requireRadarApiAuth();
  if (!auth.ok) return auth.response;

  const profile = await ensureAndLoadRadarProfile(auth.user);
  const admin = getRadarAdminClient();
  const { searchParams } = new URL(request.url);

  const q = (searchParams.get('q') || '').trim().toLowerCase();
  const employmentType = searchParams.get('employment_type') || 'all';
  const orgCategoryFilter = parseOrgCategoryFilter(searchParams.get('org_category'));
  const sourceSlug = searchParams.get('source') || 'all';
  const locationStatus = searchParams.get('location_status') || 'all';
  const minScore = Number(searchParams.get('min_score') || '0');
  const currency = searchParams.get('currency') || 'all';
  const budgetMin = searchParams.get('budget_min') ? Number(searchParams.get('budget_min')) : null;
  const skill = (searchParams.get('skill') || '').trim().toLowerCase();
  const jobStatus = searchParams.get('status') || 'ACTIVE';
  const sort = searchParams.get('sort') || 'best_match';
  const page = Math.max(1, Number(searchParams.get('page') || '1'));
  const pageSize = Math.min(50, Math.max(5, Number(searchParams.get('page_size') || '20')));

  let query = admin
    .from('jobs')
    .select(
      '*, job_sources!inner(name, slug, source_type), job_matches(*), saved_jobs(*), applications(*)'
    )
    .eq('is_duplicate', false);

  if (jobStatus !== 'ALL') {
    query = query.eq('job_status', jobStatus);
  }
  if (employmentType !== 'all') {
    query = query.eq('employment_type', employmentType);
  }
  if (locationStatus !== 'all') {
    query = query.eq('location_restriction_status', locationStatus);
  }
  if (sourceSlug !== 'all') {
    query = query.eq('job_sources.slug', sourceSlug);
  }
  if (currency !== 'all') {
    query = query.eq('salary_currency', currency.toUpperCase());
  }

  const { data: rawRows, error } = await query.order('first_seen_at', { ascending: false }).limit(500);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  let rows = rawRows || [];

  if (q) {
    rows = rows.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.company_name.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
    );
  }
  if (skill) {
    rows = rows.filter((r) =>
      (r.required_skills || []).some((s: string) => s.toLowerCase().includes(skill))
    );
  }
  if (minScore > 0) {
    rows = rows.filter((r) => (r.job_matches?.[0]?.match_score ?? 0) >= minScore);
  }
  // Budget filter is strictly optional; by default undisclosed/unpaid/negotiable remain visible
  if (budgetMin !== null && !Number.isNaN(budgetMin)) {
    rows = rows.filter((r) => {
      if (!r.budget_disclosed) return false;
      const val = r.estimated_usd_max ?? r.estimated_usd_min ?? r.salary_max ?? r.salary_min ?? 0;
      return val >= budgetMin;
    });
  }

  rows.sort((a, b) => {
    if (sort === 'newest') {
      return new Date(b.published_at || b.first_seen_at).getTime() - new Date(a.published_at || a.first_seen_at).getTime();
    }
    if (sort === 'recently_discovered') {
      return new Date(b.first_seen_at).getTime() - new Date(a.first_seen_at).getTime();
    }
    if (sort === 'highest_budget') {
      const bVal = b.estimated_usd_max ?? b.salary_max ?? -1;
      const aVal = a.estimated_usd_max ?? a.salary_max ?? -1;
      return bVal - aVal;
    }
    // Default: best_match (put ELIGIBLE before UNCLEAR/INELIGIBLE at equal tier)
    const scoreDiff = (b.job_matches?.[0]?.match_score ?? 0) - (a.job_matches?.[0]?.match_score ?? 0);
    if (scoreDiff !== 0) return scoreDiff;
    const rank = { ELIGIBLE: 3, UNCLEAR: 2, INELIGIBLE: 1 };
    return (rank[b.location_restriction_status as keyof typeof rank] || 0) - (rank[a.location_restriction_status as keyof typeof rank] || 0);
  });

    // Attach deterministic org_category cleanly
    rows = rows.map((r) => ({
      ...r,
      org_category: classifyOrganizationCategory({
        companyName: r.company_name,
        title: r.title,
        description: r.description,
        sourceUrl: r.source_url,
      }),
    }));

    if (orgCategoryFilter) {
      rows = rows.filter(
        (r) => (r as unknown as { org_category?: string }).org_category === orgCategoryFilter
      );
    }

  const total = rows.length;
  const start = (page - 1) * pageSize;
  const paginated = rows.slice(start, start + pageSize);

  return NextResponse.json({
    jobs: paginated,
    pagination: {
      page,
      page_size: pageSize,
      total,
      total_pages: Math.max(1, Math.ceil(total / pageSize)),
    },
    profile_id: profile.id,
  });
}

export async function POST(request: Request) {
  const auth = await requireRadarApiAuth();
  if (!auth.ok) return auth.response;

  const profile = await ensureAndLoadRadarProfile(auth.user);
  const body = await request.json().catch(() => null);
  const parsed = manualJobImportSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid job payload', issues: parsed.error.issues }, { status: 400 });
  }

  const input = parsed.data;
  const admin = getRadarAdminClient();

  const slugToMatch = input.source_slug === 'manual' ? 'upwork' : input.source_slug;
  const { data: source } = await admin
    .from('job_sources')
    .select('id, name, slug')
    .eq('slug', slugToMatch)
    .maybeSingle();

  if (!source) {
    return NextResponse.json({ error: 'Job source record not found' }, { status: 404 });
  }

  const eligibility = evaluateLocationEligibility({
    work_arrangement: input.work_arrangement,
    location_text: input.location_text,
    description: input.description,
    target_country: profile.preferences.target_country,
  });

  const usdEst = estimateUsdCompensation(input.salary_min, input.salary_max, input.salary_currency);
  const nowIso = new Date().toISOString();
  const externalId = `manual-${Date.now()}`;

  const { data: inserted, error: insErr } = await admin
    .from('jobs')
    .insert({
      source_id: source.id,
      external_id: externalId,
      is_duplicate: false,
      title: input.title,
      normalized_title: normalizeTextToken(input.title),
      company_name: input.company_name,
      normalized_company: normalizeTextToken(input.company_name),
      source_url: input.source_url,
      canonical_url: normalizeUrl(input.source_url),
      description: input.description,
      employment_type: input.employment_type,
      work_arrangement: input.work_arrangement,
      location_text: input.location_text,
      location_restriction_status: eligibility.status,
      eligibility_reasons: eligibility.reasons,
      timezone_requirements: eligibility.timezoneRequirements,
      work_authorization_required: eligibility.workAuthorizationRequired,
      salary_min: input.salary_min ?? null,
      salary_max: input.salary_max ?? null,
      salary_currency: input.salary_currency || null,
      compensation_type: input.compensation_type,
      budget_disclosed: Boolean(input.salary_min || input.salary_max),
      estimated_usd_min: usdEst.usdMin,
      estimated_usd_max: usdEst.usdMax,
      required_skills: input.required_skills,
      published_at: nowIso,
      first_seen_at: nowIso,
      last_seen_at: nowIso,
      fetched_at: nowIso,
      last_verified_active_at: nowIso,
      freshness_status: computeFreshnessStatus(nowIso, false),
      job_status: 'ACTIVE',
      attribution_sources: [{ source_slug: source.slug, source_name: source.name, url: input.source_url }],
    })
    .select('*')
    .single();

  if (insErr || !inserted) {
    return NextResponse.json({ error: insErr?.message || 'Failed to save manual job' }, { status: 500 });
  }

  const { analysis, providerUsed } = await evaluateJobWithAI({
    job: inserted,
    eligibility,
    profile,
  });

  await admin.from('job_matches').upsert({
    job_id: inserted.id,
    profile_id: profile.id,
    profile_fingerprint: computeProfileFingerprint(profile),
    analysis_status: 'COMPLETED',
    ...analysis,
    ai_provider_used: providerUsed,
  });

  return NextResponse.json({ job: inserted, match: analysis }, { status: 201 });
}
