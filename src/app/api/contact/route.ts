import { NextResponse } from 'next/server';
import { z } from 'zod';
import { escapeTelegramHtml, isTelegramConfigured, sendTelegramMessage } from '@/lib/radar/telegram';

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(160),
  budget: z.string().trim().max(80).optional().default('Not specified'),
  message: z.string().trim().min(10).max(2000),
  website: z.string().optional(), // Honeypot field
});

export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Please fill in your name, a valid email, and a short project brief (min 10 chars).' },
      { status: 400 }
    );
  }

  // Silently drop spam bots filling hidden honeypot
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  if (isTelegramConfigured()) {
    const html = [
      '<b>New Portfolio Lead Inquiry!</b>',
      `From: <b>${escapeTelegramHtml(parsed.data.name)}</b>`,
      `Email: <code>${escapeTelegramHtml(parsed.data.email)}</code>`,
      `Budget: <code>${escapeTelegramHtml(parsed.data.budget || 'Not specified')}</code>`,
      '',
      `<b>Project Brief:</b>`,
      `<blockquote>${escapeTelegramHtml(parsed.data.message)}</blockquote>`,
    ].join('\n');

    await sendTelegramMessage(html);
  }

  return NextResponse.json({ ok: true });
}
