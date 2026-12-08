import { NextResponse } from 'next/server';
import { getRadarAdminClient, requireRadarApiAuth } from '@/lib/radar/auth';

export async function GET() {
  const auth = await requireRadarApiAuth();
  if (!auth.ok) return auth.response;

  const admin = getRadarAdminClient();
  const [{ data: sources }, { data: jobsCounts }] = await Promise.all([
    admin.from('job_sources').select('*').order('name'),
    admin.from('jobs').select('source_id').eq('is_duplicate', false),
  ]);

  const counts: Record<string, number> = {};
  for (const j of jobsCounts || []) {
    counts[j.source_id] = (counts[j.source_id] || 0) + 1;
  }

  const enriched = (sources || []).map((s) => ({
    ...s,
    jobs_collected: counts[s.id] || 0,
  }));

  return NextResponse.json({ sources: enriched });
}

export async function PATCH(request: Request) {
  const auth = await requireRadarApiAuth();
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => ({}))) as {
    id?: string;
    is_enabled?: boolean;
    sync_interval_minutes?: number;
  };

  if (!body.id) {
    return NextResponse.json({ error: 'Source id is required' }, { status: 400 });
  }

  const updates: Record<string, unknown> = {};
  if (typeof body.is_enabled === 'boolean') updates.is_enabled = body.is_enabled;
  if (typeof body.sync_interval_minutes === 'number' && body.sync_interval_minutes >= 5) {
    updates.sync_interval_minutes = body.sync_interval_minutes;
  }

  const admin = getRadarAdminClient();
  const { data, error } = await admin
    .from('job_sources')
    .update(updates)
    .eq('id', body.id)
    .select('*')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ source: data });
}
