import { NextResponse } from 'next/server';
import { getAuthorizedEmails, getRadarAdminClient, verifyCronSecret } from '@/lib/radar/auth';
import { logRadar } from '@/lib/radar/logger';
import { loadRadarProfileById } from '@/lib/radar/profile';
import { syncAllSources } from '@/lib/radar/sync';

async function handleCronSync(request: Request) {
  if (!verifyCronSecret(request)) {
    return NextResponse.json({ error: 'Forbidden: invalid CRON_SECRET' }, { status: 403 });
  }

  try {
    const admin = getRadarAdminClient();
    const authorizedEmails = getAuthorizedEmails();
    const { data: profileRow } = await admin
      .from('profiles')
      .select('id')
      .in('email', authorizedEmails)
      .limit(1)
      .maybeSingle();

    if (!profileRow?.id) {
      return NextResponse.json({
        status: 'skipped',
        reason: 'No initialized profile found yet. Log in once to initialize profile.',
      });
    }

    const profile = await loadRadarProfileById(profileRow.id);
    const summaries = await syncAllSources({ profile, triggerType: 'SCHEDULED' });

    logRadar('info', 'cron_sync_completed', { sources: summaries.length });
    return NextResponse.json({ status: 'ok', summaries, timestamp: new Date().toISOString() });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Cron sync failed';
    logRadar('error', 'cron_sync_error', { error: msg });
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function GET(request: Request) {
  return handleCronSync(request);
}

export async function POST(request: Request) {
  return handleCronSync(request);
}
