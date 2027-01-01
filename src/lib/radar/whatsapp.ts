export function isWhatsAppConfigured(): boolean {
  const phone = process.env.CALLMEBOT_PHONE?.trim();
  const apiKey = process.env.CALLMEBOT_APIKEY?.trim();
  return Boolean(phone && apiKey);
}

export function formatHtmlToWhatsAppText(html: string): string {
  return html
    .replace(/<b>([\s\S]*?)<\/b>/gi, '*$1*')
    .replace(/<i>([\s\S]*?)<\/i>/gi, '_$1_')
    .replace(/<code>([\s\S]*?)<\/code>/gi, '`$1`')
    .replace(/<a\s+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, '$2 ($1)')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export async function sendWhatsAppMessage(
  textOrHtml: string
): Promise<{ ok: boolean; error?: string }> {
  const phone = process.env.CALLMEBOT_PHONE?.trim();
  const apiKey = process.env.CALLMEBOT_APIKEY?.trim();
  if (!phone || !apiKey) {
    return { ok: false, error: 'CALLMEBOT_PHONE or CALLMEBOT_APIKEY not configured' };
  }

  const normalizedPhone = phone.replace(/[^\d+]/g, '');
  const text = formatHtmlToWhatsAppText(textOrHtml).slice(0, 1800);

  try {
    const url = new URL('https://api.callmebot.com/whatsapp.php');
    url.searchParams.set('phone', normalizedPhone);
    url.searchParams.set('text', text);
    url.searchParams.set('apikey', apiKey);

    const res = await fetch(url.toString(), { method: 'GET' });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      return { ok: false, error: `CallMeBot HTTP ${res.status}: ${body.slice(0, 160)}` };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'CallMeBot request failed',
    };
  }
}
