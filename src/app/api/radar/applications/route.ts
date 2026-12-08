import { NextResponse } from 'next/server';
import { getRadarAdminClient, requireRadarApiAuth } from '@/lib/radar/auth';
import { ensureAndLoadRadarProfile } from '@/lib/radar/profile';
import { applicationInputSchema } from '@/lib/radar/schemas';

export async function GET() {
  const auth = await requireRadarApiAuth();
  if (!auth.ok) return auth.response;

  const profile = await ensureAndLoadRadarProfile(auth.user);
  const admin = getRadarAdminClient();

  const { data, error } = await admin
    .from('applications')
    .select('*, jobs(id, title, company_name, source_url, employment_type, location_restriction_status, compensation_type, salary_min, salary_max, salary_currency, job_sources(name, slug), job_matches(match_score)), application_notes(*)')
    .eq('profile_id', profile.id)
    .order('updated_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ applications: data || [] });
}

export async function POST(request: Request) {
  const auth = await requireRadarApiAuth();
  if (!auth.ok) return auth.response;

  const profile = await ensureAndLoadRadarProfile(auth.user);
  const body = await request.json().catch(() => null);
  const parsed = applicationInputSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid application payload', issues: parsed.error.issues }, { status: 400 });
  }

  const admin = getRadarAdminClient();
  const { data: existing } = await admin
    .from('applications')
    .select('id, application_status, status_history, applied_at')
    .eq('profile_id', profile.id)
    .eq('job_id', parsed.data.job_id)
    .maybeSingle();

  const history = Array.isArray(existing?.status_history) ? [...existing.status_history] : [];
  if (!existing || existing.application_status !== parsed.data.application_status) {
    history.push({
      from: existing?.application_status || null,
      to: parsed.data.application_status,
      at: new Date().toISOString(),
    });
  }

  const appliedAt =
    parsed.data.application_status === 'APPLIED' && !existing?.applied_at
      ? parsed.data.applied_at || new Date().toISOString()
      : parsed.data.applied_at ?? existing?.applied_at ?? null;

  const { data, error } = await admin
    .from('applications')
    .upsert(
      {
        profile_id: profile.id,
        job_id: parsed.data.job_id,
        application_status: parsed.data.application_status,
        applied_at: appliedAt,
        proposal_text: parsed.data.proposal_text ?? '',
        cover_letter: parsed.data.cover_letter ?? '',
        expected_budget: parsed.data.expected_budget ?? null,
        contact_person: parsed.data.contact_person ?? null,
        interview_date: parsed.data.interview_date ?? null,
        notes: parsed.data.notes ?? '',
        next_follow_up_at: parsed.data.next_follow_up_at ?? null,
        status_history: history,
      },
      { onConflict: 'profile_id,job_id' }
    )
    .select('*')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Create follow-up reminder notification if follow-up date is due within 24h
  if (parsed.data.next_follow_up_at) {
    const dueMs = new Date(parsed.data.next_follow_up_at).getTime();
    if (!Number.isNaN(dueMs) && dueMs - Date.now() <= 86_400_000) {
      await admin.from('notifications').upsert(
        {
          profile_id: profile.id,
          application_id: data.id,
          job_id: parsed.data.job_id,
          notification_type: 'FOLLOW_UP_DUE',
          title: 'Application Follow-Up Due',
          message: `Follow-up scheduled for ${new Date(parsed.data.next_follow_up_at).toLocaleDateString('en-US')}`,
          dedupe_key: `followup:${data.id}:${parsed.data.next_follow_up_at.slice(0, 10)}`,
        },
        { onConflict: 'dedupe_key' }
      );
    }
  }

  return NextResponse.json({ application: data });
}
