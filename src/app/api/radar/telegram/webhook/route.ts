import { NextResponse } from 'next/server';
import {
  extractReceiptTransaction,
  formatMoney,
  parseFinanceCommandArgs,
  recordFinanceTransaction,
} from '@/lib/radar/finance';
import { logRadar } from '@/lib/radar/logger';
import {
  handleTelegramCallback,
  transcribeVoiceNoteToCommand,
} from '@/lib/radar/superbot';
import {
  answerTelegramCallback,
  editTelegramMessage,
  escapeTelegramHtml,
  getTelegramFileBase64,
  sendTelegramMessage,
} from '@/lib/radar/telegram';
import {
  FINANCE_MENU_KEYBOARD,
  getPrimaryRadarProfileId,
  handleTelegramBotCommand,
} from '@/lib/radar/telegram-commands';

export const maxDuration = 60;

interface TelegramPhotoSize {
  file_id: string;
  width?: number;
  height?: number;
}

interface TelegramUpdate {
  update_id?: number;
  callback_query?: {
    id: string;
    data?: string;
    from?: { id?: number | string };
    message?: {
      message_id?: number;
      chat?: { id?: number | string };
    };
  };
  message?: {
    message_id?: number;
    text?: string;
    caption?: string;
    photo?: TelegramPhotoSize[];
    voice?: { file_id: string; duration?: number };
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

  // 1. Handle Inline Keyboard Button Callbacks (Save / Proposal / Skip / Pay Bill / Toggle Task)
  if (update.callback_query) {
    const cq = update.callback_query;
    const chatId = cq.message?.chat?.id ?? cq.from?.id;
    if (!chatId || String(chatId) !== allowedChatId) {
      return NextResponse.json({ ok: true });
    }

    const profileId = await getPrimaryRadarProfileId();
    if (!profileId || !cq.data) {
      await answerTelegramCallback(cq.id, 'Profile not ready');
      return NextResponse.json({ ok: true });
    }

    try {
      const res = await handleTelegramCallback(profileId, cq.data);
      await answerTelegramCallback(cq.id, res.toast);
      if (res.messageText) {
        if (res.editInPlace && cq.message?.message_id) {
          await editTelegramMessage(chatId, cq.message.message_id, res.messageText, res.replyMarkup);
        } else {
          await sendTelegramMessage(res.messageText, res.replyMarkup);
        }
      }
    } catch (err) {
      await answerTelegramCallback(cq.id, 'Action failed');
      logRadar('error', 'Telegram callback error', {
        error: err instanceof Error ? err.message : 'unknown',
      });
    }
    return NextResponse.json({ ok: true });
  }

  const msg = update.message;
  if (!msg?.chat?.id) {
    return NextResponse.json({ ok: true });
  }

  // Strictly restrict bot usage to the single authorized Telegram chat
  if (String(msg.chat.id) !== allowedChatId) {
    logRadar('warn', 'Ignored Telegram message from unauthorized chat', {
      chatId: String(msg.chat.id),
    });
    return NextResponse.json({ ok: true });
  }

  // 2. Handle Receipt / Transfer Screenshot Photos
  if (msg.photo && msg.photo.length > 0) {
    const profileId = await getPrimaryRadarProfileId();
    if (!profileId) {
      await sendTelegramMessage('Profil belum terinisialisasi. Login sekali di /radar/login dulu.');
      return NextResponse.json({ ok: true });
    }

    const caption = (msg.caption || '').trim();
    const captionParsed = caption
      ? parseFinanceCommandArgs(caption.replace(/^\/(out|in|keluar|masuk)\s+/i, ''))
      : null;

    if (captionParsed) {
      const isIncome = /^\/?(in|masuk)\b/i.test(caption);
      const tx = await recordFinanceTransaction({
        profileId,
        txType: isIncome ? 'income' : 'expense',
        amount: captionParsed.parsedAmount.amount,
        currency: captionParsed.parsedAmount.currency,
        category: captionParsed.category,
        note: captionParsed.note || 'Photo receipt',
        source: 'telegram',
      });
      await sendTelegramMessage(
        `<b>Struk Tercatat</b> (ID: <code>${tx.id.slice(0, 6)}</code>)\n${tx.tx_type === 'income' ? '+' : '-'}<b>${formatMoney(tx.amount, tx.currency)}</b> [<code>${escapeTelegramHtml(tx.category)}</code>]`,
        FINANCE_MENU_KEYBOARD
      );
      return NextResponse.json({ ok: true });
    }

    const largest = msg.photo[msg.photo.length - 1];
    const fileData = await getTelegramFileBase64(largest.file_id);
    const extracted = fileData
      ? await extractReceiptTransaction(fileData.base64, fileData.mimeType)
      : null;

    if (extracted) {
      const tx = await recordFinanceTransaction({
        profileId,
        txType: extracted.tx_type,
        amount: extracted.amount,
        currency: extracted.currency,
        category: extracted.category,
        note: extracted.note || 'Receipt OCR',
        source: 'telegram',
      });
      await sendTelegramMessage(
        `<b>Struk Terbaca Otomatis!</b> (ID: <code>${tx.id.slice(0, 6)}</code>)\nNominal: <b>${tx.tx_type === 'income' ? '+' : '-'}${formatMoney(tx.amount, tx.currency)}</b>\nKategori: <code>${escapeTelegramHtml(tx.category)}</code>\nCatatan: ${escapeTelegramHtml(tx.note)}`,
        FINANCE_MENU_KEYBOARD
      );
    } else {
      await sendTelegramMessage(
        'Foto diterima, namun OCR otomatis butuh <code>AI_API_KEY</code> di Vercel.\nAlternatif instan: kirim foto sambil isi caption mis. <code>35k makan siang</code>.',
        FINANCE_MENU_KEYBOARD
      );
    }
    return NextResponse.json({ ok: true });
  }

  // 3. Handle Voice Notes (Voice -> Command transcription)
  if (msg.voice?.file_id) {
    const fileData = await getTelegramFileBase64(msg.voice.file_id);
    const transcribed = fileData
      ? await transcribeVoiceNoteToCommand(fileData.base64, 'audio/ogg')
      : null;

    if (!transcribed) {
      await sendTelegramMessage(
        'Voice note diterima, namun transkripsi suara otomatis butuh <code>AI_API_KEY</code> di Vercel Environment Variables.'
      );
      return NextResponse.json({ ok: true });
    }

    try {
      const reply = await handleTelegramBotCommand(transcribed);
      await sendTelegramMessage(
        `<i>Voice: "${escapeTelegramHtml(transcribed)}"</i>\n\n${reply.text}`,
        reply.replyMarkup
      );
    } catch {
      await sendTelegramMessage('Gagal mengeksekusi perintah dari voice note.');
    }
    return NextResponse.json({ ok: true });
  }

  // 4. Handle Text & Reply Commands
  if (!msg.text) {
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
