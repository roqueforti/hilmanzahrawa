import { NextResponse } from 'next/server';
import { verifyCronSecret } from '@/lib/radar/auth';
import { logRadar } from '@/lib/radar/logger';
import { buildMorningBriefingHtml } from '@/lib/radar/morning-motivation';
import { isTelegramConfigured, sendTelegramMessage } from '@/lib/radar/telegram';
import { MAIN_HOME_KEYBOARD } from '@/lib/radar/telegram-commands';

async function handleMorningCron(request: Request) {
  if (!verifyCronSecret(request)) {
    return NextResponse.json({ error: 'Forbidden: invalid CRON_SECRET' }, { status: 403 });
  }

  if (!isTelegramConfigured()) {
    return NextResponse.json(
      { status: 'skipped', reason: 'Telegram bot is not configured' },
      { status: 503 }
    );
  }

  const motivation = await buildMorningBriefingHtml();
  const res = await sendTelegramMessage(motivation.html, MAIN_HOME_KEYBOARD);
  if (!res.ok) {
    logRadar('error', 'morning_motivation_failed', { error: res.error });
    return NextResponse.json({ error: res.error || 'Telegram send failed' }, { status: 502 });
  }

  logRadar('info', 'morning_motivation_sent', {
    theme: motivation.entry.theme,
    jobCount: motivation.jobCount,
  });
  return NextResponse.json({
    status: 'ok',
    theme: motivation.entry.theme,
    job_count: motivation.jobCount,
    sent_at: new Date().toISOString(),
  });
}

export async function GET(request: Request) {
  return handleMorningCron(request);
}

export async function POST(request: Request) {
  return handleMorningCron(request);
}
