import { NextResponse } from 'next/server';
import { getRadarAdminClient, requireRadarApiAuth } from '@/lib/radar/auth';
import { evaluateLocationEligibility } from '@/lib/radar/eligibility';
import { computeProfileFingerprint, ensureAndLoadRadarProfile } from '@/lib/radar/profile';
import { evaluateJobWithAI } from '@/lib/radar/scoring';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireRadarApiAuth();
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const admin = getRadarAdminClient();

  const { data: job, error } = await admin
    .from('jobs')
    .select(
      '*, job_sources(*), job_matches(*), saved_jobs(*), applications(*, application_notes(*))'
    )
    .eq('id', id)
    .maybeSingle();

  if (error || !job) {
    return NextResponse.json({ error: error?.message || 'Job not found' }, { status: 404 });
  }

  return NextResponse.json({ job });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireRadarApiAuth();
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const body = (await request.json().catch(() => ({}))) as { job_status?: string };

  if (!body.job_status || !['ACTIVE', 'EXPIRED', 'CLOSED', 'DISMISSED'].includes(body.job_status)) {
    return NextResponse.json({ error: 'Invalid job_status' }, { status: 400 });
  }

  const admin = getRadarAdminClient();
  const { data, error } = await admin
    .from('jobs')
    .update({ job_status: body.job_status })
    .eq('id', id)
    .select('*')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ job: data });
}

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireRadarApiAuth();
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const profile = await ensureAndLoadRadarProfile(auth.user);
  const admin = getRadarAdminClient();

  const { data: job, error } = await admin.from('jobs').select('*').eq('id', id).maybeSingle();
  if (error || !job) {
    return NextResponse.json({ error: 'Job not found' }, { status: 404 });
  }

  const eligibility = evaluateLocationEligibility({
    work_arrangement: job.work_arrangement,
    location_text: job.location_text,
    description: job.description,
    eligible_countries: job.eligible_countries || [],
    excluded_countries: job.excluded_countries || [],
    target_country: profile.preferences.target_country,
  });

  const { analysis, providerUsed } = await evaluateJobWithAI({ job, eligibility, profile });

  const { data: savedMatch, error: mErr } = await admin
    .from('job_matches')
    .upsert(
      {
        job_id: job.id,
        profile_id: profile.id,
        profile_fingerprint: computeProfileFingerprint(profile),
        analysis_status: 'COMPLETED',
        ...analysis,
        ai_provider_used: providerUsed,
        analyzed_at: new Date().toISOString(),
      },
      { onConflict: 'job_id,profile_id' }
    )
    .select('*')
    .single();

  if (mErr) {
    return NextResponse.json({ error: mErr.message }, { status: 500 });
  }

  return NextResponse.json({ match: savedMatch });
}
