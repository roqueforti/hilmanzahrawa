import { NextResponse } from 'next/server';
import { verifyCronSecret } from '@/lib/radar/auth';
import { logRadar } from '@/lib/radar/logger';
import { buildMorningBriefingHtml } from '@/lib/radar/morning-motivation';
import { formatRoutineTelegramMessage, getRoutineDashboardData } from '@/lib/radar/routine';
import { isTelegramConfigured, sendTelegramMessage } from '@/lib/radar/telegram';
import { getPrimaryRadarProfileId, MAIN_HOME_KEYBOARD } from '@/lib/radar/telegram-commands';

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

  // Send 2027 Daily Routine interactive checklist every morning as a standing daily reminder
  let routineSent = false;
  try {
    const profileId = await getPrimaryRadarProfileId();
    if (profileId) {
      const routineData = await getRoutineDashboardData(profileId);
      const formatted = formatRoutineTelegramMessage(routineData);
      const rRes = await sendTelegramMessage(formatted.text, formatted.replyMarkup);
      routineSent = rRes.ok;
    }
  } catch (err) {
    logRadar('warn', 'morning_routine_reminder_failed', {
      error: err instanceof Error ? err.message : 'unknown',
    });
  }

  logRadar('info', 'morning_motivation_sent', {
    theme: motivation.entry.theme,
    jobCount: motivation.jobCount,
    routineSent,
  });
  return NextResponse.json({
    status: 'ok',
    theme: motivation.entry.theme,
    job_count: motivation.jobCount,
    routine_sent: routineSent,
    sent_at: new Date().toISOString(),
  });
}

export async function GET(request: Request) {
  return handleMorningCron(request);
}

export async function POST(request: Request) {
  return handleMorningCron(request);
}
