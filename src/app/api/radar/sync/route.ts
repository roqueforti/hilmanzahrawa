import { NextResponse } from 'next/server';
import { getRadarAdminClient, requireRadarApiAuth } from '@/lib/radar/auth';
import { ensureAndLoadRadarProfile } from '@/lib/radar/profile';
import { checkRateLimit } from '@/lib/radar/rate-limit';
import { reanalyzeJobsForProfile, syncAllSources } from '@/lib/radar/sync';

export async function GET() {
  const auth = await requireRadarApiAuth();
  if (!auth.ok) return auth.response;

  const admin = getRadarAdminClient();
  const [{ data: sources }, { data: logs }] = await Promise.all([
    admin.from('job_sources').select('*').order('name'),
    admin
      .from('source_sync_logs')
      .select('*, job_sources(name, slug)')
      .order('started_at', { ascending: false })
      .limit(25),
  ]);

  return NextResponse.json({ sources: sources || [], logs: logs || [] });
}

export async function POST(request: Request) {
  const auth = await requireRadarApiAuth();
  if (!auth.ok) return auth.response;

  const rl = checkRateLimit(`sync:${auth.user.id}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded. Wait a moment before syncing again.' }, { status: 429 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    source_slug?: string;
    reanalyze?: boolean;
  };

  const profile = await ensureAndLoadRadarProfile(auth.user);

  if (body.reanalyze) {
    const reanalyzedCount = await reanalyzeJobsForProfile(profile);
    return NextResponse.json({ status: 'ok', reanalyzed: reanalyzedCount });
  }

  const summaries = await syncAllSources({
    profile,
    triggerType: 'MANUAL',
    sourceSlug: body.source_slug,
  });

  return NextResponse.json({ status: 'ok', summaries });
}
