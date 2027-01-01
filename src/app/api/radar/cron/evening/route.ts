import { NextResponse } from 'next/server';
import { verifyCronSecret } from '@/lib/radar/auth';
import { buildEveningWrapUp } from '@/lib/radar/superbot';
import { isTelegramConfigured, sendTelegramMessage } from '@/lib/radar/telegram';
import { getPrimaryRadarProfileId, MAIN_HOME_KEYBOARD } from '@/lib/radar/telegram-commands';
import { isWhatsAppConfigured, sendWhatsAppMessage } from '@/lib/radar/whatsapp';

async function handleEveningCron(request: Request) {
  if (!verifyCronSecret(request)) {
    return NextResponse.json({ error: 'Forbidden: invalid CRON_SECRET' }, { status: 403 });
  }
  if (!isTelegramConfigured()) {
    return NextResponse.json({ status: 'skipped', reason: 'Telegram not configured' }, { status: 503 });
  }
  const profileId = await getPrimaryRadarProfileId();
  if (!profileId) {
    return NextResponse.json({ status: 'skipped', reason: 'No profile found' });
  }

  const html = await buildEveningWrapUp(profileId);
  const res = await sendTelegramMessage(html, MAIN_HOME_KEYBOARD);
  if (!res.ok) {
    return NextResponse.json({ error: res.error || 'Telegram send failed' }, { status: 502 });
  }
  let whatsappSent = false;
  if (isWhatsAppConfigured()) {
    const waRes = await sendWhatsAppMessage(html);
    whatsappSent = waRes.ok;
  }
  return NextResponse.json({ status: 'ok', whatsapp_sent: whatsappSent, sent_at: new Date().toISOString() });
}

export async function GET(request: Request) {
  return handleEveningCron(request);
}

export async function POST(request: Request) {
  return handleEveningCron(request);
}
