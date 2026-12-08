import { NextResponse } from 'next/server';
import { getRadarAdminClient, requireRadarApiAuth } from '@/lib/radar/auth';
import { ensureAndLoadRadarProfile } from '@/lib/radar/profile';
import { savedJobInputSchema } from '@/lib/radar/schemas';

export async function GET() {
  const auth = await requireRadarApiAuth();
  if (!auth.ok) return auth.response;

  const profile = await ensureAndLoadRadarProfile(auth.user);
  const admin = getRadarAdminClient();

  const { data, error } = await admin
    .from('saved_jobs')
    .select('*, jobs(*, job_sources(name, slug), job_matches(*))')
    .eq('profile_id', profile.id)
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ saved_jobs: data || [] });
}

export async function POST(request: Request) {
  const auth = await requireRadarApiAuth();
  if (!auth.ok) return auth.response;

  const profile = await ensureAndLoadRadarProfile(auth.user);
  const body = await request.json().catch(() => null);
  const parsed = savedJobInputSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid saved job payload', issues: parsed.error.issues }, { status: 400 });
  }

  const admin = getRadarAdminClient();
  const { data, error } = await admin
    .from('saved_jobs')
    .upsert(
      {
        profile_id: profile.id,
        ...parsed.data,
      },
      { onConflict: 'profile_id,job_id' }
    )
    .select('*')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ saved_job: data });
}

export async function DELETE(request: Request) {
  const auth = await requireRadarApiAuth();
  if (!auth.ok) return auth.response;

  const profile = await ensureAndLoadRadarProfile(auth.user);
  const { searchParams } = new URL(request.url);
  const jobId = searchParams.get('job_id');
  if (!jobId) {
    return NextResponse.json({ error: 'job_id is required' }, { status: 400 });
  }

  const admin = getRadarAdminClient();
  const { error } = await admin
    .from('saved_jobs')
    .delete()
    .eq('profile_id', profile.id)
    .eq('job_id', jobId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
