import { NextResponse } from 'next/server';
import { logRadar } from '@/lib/radar/logger';
import { sendTelegramMessage } from '@/lib/radar/telegram';
import { handleTelegramBotCommand } from '@/lib/radar/telegram-commands';

export const maxDuration = 60;

interface TelegramUpdate {
  update_id?: number;
  message?: {
    message_id?: number;
    text?: string;
    chat?: { id?: number | string };
    from?: { id?: number | string };
    reply_to_message?: { text?: string };
  };
}

export async function POST(request: Request) {
  const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
  const providedSecret = request.headers.get('x-telegram-bot-api-secret-token')?.trim();

  if (!expectedSecret || providedSecret !== expectedSecret) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const allowedChatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!allowedChatId) {
    return NextResponse.json({ error: 'Telegram chat ID not configured' }, { status: 503 });
  }

  let update: TelegramUpdate;
  try {
    update = (await request.json()) as TelegramUpdate;
  } catch {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  const msg = update.message;
  if (!msg?.text || !msg.chat?.id) {
    return NextResponse.json({ ok: true });
  }

  // Strictly restrict bot usage to the single authorized Telegram chat
  if (String(msg.chat.id) !== allowedChatId) {
    logRadar('warn', 'Ignored Telegram message from unauthorized chat', {
      chatId: String(msg.chat.id),
    });
    return NextResponse.json({ ok: true });
  }

  try {
    const reply = await handleTelegramBotCommand(msg.text, msg.reply_to_message?.text);
    await sendTelegramMessage(reply.text, reply.replyMarkup);
  } catch (err) {
    logRadar('error', 'Telegram webhook command error', {
      error: err instanceof Error ? err.message : 'unknown',
    });
    await sendTelegramMessage('Terjadi error saat memproses perintah. Coba lagi sebentar.');
  }

  return NextResponse.json({ ok: true });
}
