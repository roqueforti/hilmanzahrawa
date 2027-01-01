export interface TelegramJobAlertParams {
  jobId: string;
  title: string;
  companyName: string;
  sourceName: string;
  sourceUrl: string;
  employmentType: string;
  locationStatus: string;
  compensationText?: string;
  matchScore: number;
  matchCategory: string;
  matchingSkills?: string[];
  appUrl?: string;
}

export function isTelegramConfigured(): boolean {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN?.trim() && process.env.TELEGRAM_CHAT_ID?.trim());
}

export function escapeTelegramHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function parseMinutes(hhmm: string | null | undefined): number | null {
  if (!hhmm) return null;
  const m = hhmm.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h < 0 || h > 23 || min < 0 || min > 59) return null;
  return h * 60 + min;
}

export function isWithinQuietHours(
  quietStart?: string | null,
  quietEnd?: string | null,
  timezone = 'Asia/Jakarta',
  now = new Date()
): boolean {
  const startMin = parseMinutes(quietStart);
  const endMin = parseMinutes(quietEnd);
  if (startMin === null || endMin === null || startMin === endMin) {
    return false;
  }

  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone || 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
  const currentMin = (hour % 24) * 60 + minute;

  if (startMin < endMin) {
    return currentMin >= startMin && currentMin < endMin;
  }
  // Overnight quiet hours (e.g. 23:00 -> 07:00)
  return currentMin >= startMin || currentMin < endMin;
}

export function formatJobMatchTelegramMessage(params: TelegramJobAlertParams): string {
  const baseUrl = (params.appUrl || process.env.APP_URL || 'https://hilmanzahrawa.vercel.app').replace(/\/+$/, '');
  const radarUrl = `${baseUrl}/radar/jobs/${params.jobId}`;
  const skills = (params.matchingSkills || []).slice(0, 5).map(escapeTelegramHtml).join(', ');

  const lines = [
    `<b>🎯 ${params.matchScore}% ${escapeTelegramHtml(params.matchCategory)}</b>`,
    `<b>${escapeTelegramHtml(params.title)}</b>`,
    `${escapeTelegramHtml(params.companyName)} · via ${escapeTelegramHtml(params.sourceName)}`,
    `Type: <code>${escapeTelegramHtml(params.employmentType)}</code> · Location: <code>${escapeTelegramHtml(params.locationStatus)}</code>`,
  ];

  if (params.compensationText) {
    lines.push(`Compensation: ${escapeTelegramHtml(params.compensationText)}`);
  }
  if (skills) {
    lines.push(`Matching skills: ${skills}`);
  }

  lines.push(
    '',
    `<a href="${escapeTelegramHtml(radarUrl)}">Open in Personal Job Radar</a> · <a href="${escapeTelegramHtml(params.sourceUrl)}">Original Listing</a>`
  );

  return lines.join('\n');
}

export function buildJobAlertInlineKeyboard(jobId: string): Record<string, unknown> {
  return {
    inline_keyboard: [
      [
        { text: 'Save', callback_data: `job_save:${jobId}` },
        { text: 'Buat Proposal', callback_data: `job_prop:${jobId}` },
        { text: 'Skip', callback_data: `job_skip:${jobId}` },
      ],
    ],
  };
}

export async function answerTelegramCallback(
  callbackQueryId: string,
  text?: string
): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!token || !callbackQueryId) return;
  try {
    await fetch(`https://api.telegram.org/bot${token}/answerCallbackQuery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        callback_query_id: callbackQueryId,
        text: text ? text.slice(0, 180) : undefined,
      }),
    });
  } catch {
    // Non-fatal
  }
}

export async function getTelegramFileBase64(
  fileId: string
): Promise<{ base64: string; mimeType: string } | null> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!token || !fileId) return null;

  try {
    const infoRes = await fetch(
      `https://api.telegram.org/bot${token}/getFile?file_id=${encodeURIComponent(fileId)}`
    );
    if (!infoRes.ok) return null;
    const info = (await infoRes.json()) as { ok?: boolean; result?: { file_path?: string } };
    const filePath = info.result?.file_path;
    if (!filePath) return null;

    const fileRes = await fetch(`https://api.telegram.org/file/bot${token}/${filePath}`);
    if (!fileRes.ok) return null;
    const buf = Buffer.from(await fileRes.arrayBuffer());
    const lower = filePath.toLowerCase();
    const mimeType = lower.endsWith('.png')
      ? 'image/png'
      : lower.endsWith('.ogg') || lower.endsWith('.oga')
      ? 'audio/ogg'
      : lower.endsWith('.mp3')
      ? 'audio/mpeg'
      : 'image/jpeg';
    return { base64: buf.toString('base64'), mimeType };
  } catch {
    return null;
  }
}

export async function sendTelegramMessage(
  htmlText: string,
  replyMarkup?: Record<string, unknown>
): Promise<{ ok: boolean; error?: string }> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) {
    return { ok: false, error: 'TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not configured' };
  }

  try {
    const payload: Record<string, unknown> = {
      chat_id: chatId,
      text: htmlText,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    };
    if (replyMarkup) {
      payload.reply_markup = replyMarkup;
    }

    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      return { ok: false, error: `Telegram API ${res.status}: ${errBody.slice(0, 200)}` };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Telegram request failed',
    };
  }
}

export async function editTelegramMessage(
  chatId: string | number,
  messageId: number,
  htmlText: string,
  replyMarkup?: Record<string, unknown>
): Promise<{ ok: boolean; error?: string }> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!token) {
    return { ok: false, error: 'TELEGRAM_BOT_TOKEN is not configured' };
  }

  try {
    const payload: Record<string, unknown> = {
      chat_id: chatId,
      message_id: messageId,
      text: htmlText,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    };
    if (replyMarkup) {
      payload.reply_markup = replyMarkup;
    }

    const res = await fetch(`https://api.telegram.org/bot${token}/editMessageText`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      return { ok: false, error: `Telegram API ${res.status}: ${errBody.slice(0, 200)}` };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Telegram editMessageText failed',
    };
  }
}
