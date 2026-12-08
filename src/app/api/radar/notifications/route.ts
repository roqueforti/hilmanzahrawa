import { NextResponse } from 'next/server';
import { getRadarAdminClient, requireRadarApiAuth } from '@/lib/radar/auth';
import { ensureAndLoadRadarProfile } from '@/lib/radar/profile';
import { isTelegramConfigured, sendTelegramMessage } from '@/lib/radar/telegram';

export async function GET() {
  const auth = await requireRadarApiAuth();
  if (!auth.ok) return auth.response;

  const profile = await ensureAndLoadRadarProfile(auth.user);
  const admin = getRadarAdminClient();

  const { data, error } = await admin
    .from('notifications')
    .select('*')
    .eq('profile_id', profile.id)
    .order('created_at', { ascending: false })
    .limit(60);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    notifications: data || [],
    telegram_configured: isTelegramConfigured(),
  });
}

export async function POST(request: Request) {
  const auth = await requireRadarApiAuth();
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => ({}))) as { action?: string };
  if (body.action !== 'test_telegram') {
    return NextResponse.json({ error: 'Unsupported action' }, { status: 400 });
  }

  if (!isTelegramConfigured()) {
    return NextResponse.json(
      {
        error:
          'Telegram Bot is not configured on Vercel yet. Add TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in Vercel Environment Variables, then redeploy.',
      },
      { status: 400 }
    );
  }

  const result = await sendTelegramMessage(
    '<b>Personal Job Radar</b>\nTelegram bot notifications are connected and ready.'
  );
  if (!result.ok) {
    return NextResponse.json({ error: result.error || 'Failed to send test message' }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}

export async function PATCH(request: Request) {
  const auth = await requireRadarApiAuth();
  if (!auth.ok) return auth.response;

  const profile = await ensureAndLoadRadarProfile(auth.user);
  const body = (await request.json().catch(() => ({}))) as { id?: string; mark_all_read?: boolean };
  const admin = getRadarAdminClient();

  if (body.mark_all_read) {
    await admin
      .from('notifications')
      .update({ is_read: true })
      .eq('profile_id', profile.id)
      .eq('is_read', false);
  } else if (body.id) {
    await admin
      .from('notifications')
      .update({ is_read: true })
      .eq('id', body.id)
      .eq('profile_id', profile.id);
  }

  return NextResponse.json({ ok: true });
}
