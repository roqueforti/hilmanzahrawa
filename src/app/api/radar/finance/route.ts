import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireRadarApiAuth } from '@/lib/radar/auth';
import { ensureAndLoadRadarProfile } from '@/lib/radar/profile';
import {
  deleteFinanceTransaction,
  getFinanceSummary,
  recordFinanceTransaction,
  upsertFinanceBudget,
} from '@/lib/radar/finance';

const txSchema = z.object({
  action: z.literal('add_tx').optional(),
  tx_type: z.enum(['income', 'expense']),
  amount: z.number().positive(),
  currency: z.enum(['IDR', 'USD']).default('IDR'),
  category: z.string().min(1).max(40).default('general'),
  note: z.string().max(300).default(''),
});

const budgetSchema = z.object({
  action: z.literal('upsert_budget'),
  category: z.string().min(1).max(40),
  monthly_limit: z.number().positive(),
  currency: z.enum(['IDR', 'USD']).default('IDR'),
});

export async function GET(request: Request) {
  const auth = await requireRadarApiAuth();
  if (!auth.ok) return auth.response;

  const profile = await ensureAndLoadRadarProfile(auth.user);
  const { searchParams } = new URL(request.url);
  const periodParam = searchParams.get('period');
  const period =
    periodParam === 'today' || periodParam === 'week' || periodParam === 'all'
      ? periodParam
      : 'month';

  const summary = await getFinanceSummary(profile.id, period);
  return NextResponse.json(summary);
}

export async function POST(request: Request) {
  const auth = await requireRadarApiAuth();
  if (!auth.ok) return auth.response;

  const profile = await ensureAndLoadRadarProfile(auth.user);
  const body = await request.json().catch(() => ({}));

  if (body?.action === 'upsert_budget') {
    const parsed = budgetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid budget input' }, { status: 400 });
    }
    const budget = await upsertFinanceBudget(
      profile.id,
      parsed.data.category,
      parsed.data.monthly_limit,
      parsed.data.currency
    );
    return NextResponse.json({ budget });
  }

  const parsed = txSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid transaction input' }, { status: 400 });
  }

  const tx = await recordFinanceTransaction({
    profileId: profile.id,
    txType: parsed.data.tx_type,
    amount: parsed.data.amount,
    currency: parsed.data.currency,
    category: parsed.data.category,
    note: parsed.data.note,
    source: 'web',
  });
  return NextResponse.json({ transaction: tx });
}

export async function DELETE(request: Request) {
  const auth = await requireRadarApiAuth();
  if (!auth.ok) return auth.response;

  const profile = await ensureAndLoadRadarProfile(auth.user);
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'id required' }, { status: 400 });
  }

  const deleted = await deleteFinanceTransaction(profile.id, id);
  if (!deleted) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  return NextResponse.json({ deleted });
}
