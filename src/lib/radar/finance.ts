import { getRadarAdminClient } from './auth';

export interface ParsedAmount {
  amount: number;
  currency: 'IDR' | 'USD';
}

export interface FinanceTransaction {
  id: string;
  profile_id: string;
  tx_type: 'income' | 'expense';
  amount: number;
  currency: string;
  category: string;
  account: string;
  note: string;
  occurred_at: string;
  source: 'telegram' | 'web' | 'import';
  created_at: string;
}

export interface FinanceBudget {
  id: string;
  profile_id: string;
  category: string;
  monthly_limit: number;
  currency: string;
}

export function parseMoneyAmount(raw: string): ParsedAmount | null {
  const input = raw.trim().toLowerCase().replace(/\s+/g, '');
  if (!input) return null;

  let currency: 'IDR' | 'USD' = 'IDR';
  let body = input;

  if (body.startsWith('$') || body.startsWith('usd')) {
    currency = 'USD';
    body = body.replace(/^(\$+|usd)/, '');
  } else if (body.startsWith('rp')) {
    currency = 'IDR';
    body = body.replace(/^rp/, '');
  }

  let multiplier = 1;
  if (/(juta|jt)$/.test(body)) {
    multiplier = 1_000_000;
    body = body.replace(/(juta|jt)$/, '');
  } else if (/(ribu|rb|k)$/.test(body)) {
    multiplier = 1_000;
    body = body.replace(/(ribu|rb|k)$/, '');
  }

  if (!body) return null;

  // Handle thousand separators vs decimal separators cleanly
  let normalizedNumber = body;
  if (multiplier > 1) {
    // e.g. 1.5jt or 1,5jt -> 1.5
    normalizedNumber = body.replace(',', '.');
  } else if (/^\d{1,3}(\.\d{3})+$/.test(body)) {
    // e.g. 50.000 or 1.250.000
    normalizedNumber = body.replace(/\./g, '');
  } else if (/^\d{1,3}(,\d{3})+$/.test(body)) {
    // e.g. 50,000
    normalizedNumber = body.replace(/,/g, '');
  } else {
    normalizedNumber = body.replace(',', '.');
  }

  const parsed = Number(normalizedNumber);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;

  const amount = Math.round(parsed * multiplier * 100) / 100;
  if (amount <= 0 || amount > 1_000_000_000_000) return null;

  return { amount, currency };
}

export function parseFinanceCommandArgs(
  rawArgs: string
): { parsedAmount: ParsedAmount; category: string; note: string } | null {
  const tokens = rawArgs.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return null;

  const parsedAmount = parseMoneyAmount(tokens[0]);
  if (!parsedAmount) return null;

  const rawCategory = tokens[1] ? tokens[1].toLowerCase().replace(/[^a-z0-9_-]/g, '') : '';
  const category = rawCategory || 'general';
  const note = tokens.slice(2).join(' ').trim();

  return { parsedAmount, category, note };
}

export function formatMoney(amount: number, currency = 'IDR'): string {
  const safe = Number(amount) || 0;
  if (currency.toUpperCase() === 'USD') {
    const hasDecimals = Math.abs(safe % 1) > 0.001;
    return `$${safe.toLocaleString('en-US', {
      minimumFractionDigits: hasDecimals ? 2 : 0,
      maximumFractionDigits: 2,
    })}`;
  }
  return `Rp ${Math.round(safe).toLocaleString('id-ID')}`;
}

export function getPeriodStartIso(period: 'today' | 'week' | 'month' | 'all', now = new Date()): string | null {
  if (period === 'all') return null;

  // Use Asia/Jakarta (+07:00) calendar boundaries
  const jakartaOffsetMs = 7 * 60 * 60 * 1000;
  const local = new Date(now.getTime() + jakartaOffsetMs);

  if (period === 'today') {
    const startLocal = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate(), 0, 0, 0);
    return new Date(startLocal - jakartaOffsetMs).toISOString();
  }

  if (period === 'week') {
    const day = local.getUTCDay();
    const diffToMonday = day === 0 ? 6 : day - 1;
    const startLocal = Date.UTC(
      local.getUTCFullYear(),
      local.getUTCMonth(),
      local.getUTCDate() - diffToMonday,
      0,
      0,
      0
    );
    return new Date(startLocal - jakartaOffsetMs).toISOString();
  }

  const startMonthLocal = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), 1, 0, 0, 0);
  return new Date(startMonthLocal - jakartaOffsetMs).toISOString();
}

export async function recordFinanceTransaction(params: {
  profileId: string;
  txType: 'income' | 'expense';
  amount: number;
  currency?: string;
  category?: string;
  account?: string;
  note?: string;
  source?: 'telegram' | 'web' | 'import';
}): Promise<FinanceTransaction> {
  const admin = getRadarAdminClient();
  const { data, error } = await admin
    .from('finance_transactions')
    .insert({
      profile_id: params.profileId,
      tx_type: params.txType,
      amount: params.amount,
      currency: (params.currency || 'IDR').toUpperCase(),
      category: (params.category || 'general').toLowerCase(),
      account: (params.account || 'main').toLowerCase(),
      note: (params.note || '').slice(0, 300),
      source: params.source || 'telegram',
    })
    .select('*')
    .single();

  if (error || !data) {
    throw new Error(`Failed to record transaction: ${error?.message || 'unknown'}`);
  }
  return data as FinanceTransaction;
}

export async function getFinanceSummary(
  profileId: string,
  period: 'today' | 'week' | 'month' | 'all' = 'month'
) {
  const admin = getRadarAdminClient();
  const startIso = getPeriodStartIso(period);

  let query = admin
    .from('finance_transactions')
    .select('*')
    .eq('profile_id', profileId)
    .order('occurred_at', { ascending: false })
    .limit(500);

  if (startIso) {
    query = query.gte('occurred_at', startIso);
  }

  const [{ data: txs, error: txErr }, { data: budgets }] = await Promise.all([
    query,
    admin.from('finance_budgets').select('*').eq('profile_id', profileId),
  ]);

  if (txErr) {
    throw new Error(`Failed to load finance summary: ${txErr.message}`);
  }

  const rows = (txs || []) as FinanceTransaction[];
  const byCurrency: Record<string, { income: number; expense: number; net: number }> = {};
  const expenseByCategory: Record<string, { amount: number; currency: string }> = {};

  for (const row of rows) {
    const curr = (row.currency || 'IDR').toUpperCase();
    if (!byCurrency[curr]) {
      byCurrency[curr] = { income: 0, expense: 0, net: 0 };
    }
    const amt = Number(row.amount) || 0;
    if (row.tx_type === 'income') {
      byCurrency[curr].income += amt;
      byCurrency[curr].net += amt;
    } else {
      byCurrency[curr].expense += amt;
      byCurrency[curr].net -= amt;
      const catKey = `${row.category}:${curr}`;
      if (!expenseByCategory[catKey]) {
        expenseByCategory[catKey] = { amount: 0, currency: curr };
      }
      expenseByCategory[catKey].amount += amt;
    }
  }

  return {
    period,
    count: rows.length,
    byCurrency,
    expenseByCategory,
    budgets: (budgets || []) as FinanceBudget[],
    recent: rows.slice(0, 10),
  };
}

export async function upsertFinanceBudget(
  profileId: string,
  category: string,
  monthlyLimit: number,
  currency = 'IDR'
): Promise<FinanceBudget> {
  const admin = getRadarAdminClient();
  const cleanCat = category.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '') || 'general';
  const { data, error } = await admin
    .from('finance_budgets')
    .upsert(
      {
        profile_id: profileId,
        category: cleanCat,
        monthly_limit: monthlyLimit,
        currency: currency.toUpperCase(),
      },
      { onConflict: 'profile_id,category' }
    )
    .select('*')
    .single();

  if (error || !data) {
    throw new Error(`Failed to save budget: ${error?.message || 'unknown'}`);
  }
  return data as FinanceBudget;
}

export async function deleteFinanceBudget(
  profileId: string,
  category: string
): Promise<boolean> {
  const admin = getRadarAdminClient();
  const cleanCat = category.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
  if (!cleanCat) return false;
  const { data } = await admin
    .from('finance_budgets')
    .delete()
    .eq('profile_id', profileId)
    .eq('category', cleanCat)
    .select('id');
  return Boolean(data && data.length > 0);
}

// ============================================================================
// FINANCE GOALS (Savings / Wedding / Emergency Fund)
// ============================================================================
export interface FinanceGoal {
  id: string;
  profile_id: string;
  name: string;
  slug: string;
  target_amount: number;
  current_amount: number;
  currency: string;
  deadline: string | null;
}

function slugifyToken(raw: string): string {
  return (
    raw
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'goal'
  );
}

export async function listFinanceGoals(profileId: string): Promise<FinanceGoal[]> {
  const admin = getRadarAdminClient();
  const { data } = await admin
    .from('finance_goals')
    .select('*')
    .eq('profile_id', profileId)
    .order('created_at', { ascending: true });
  return (data || []) as FinanceGoal[];
}

export async function upsertFinanceGoal(params: {
  profileId: string;
  name: string;
  targetAmount: number;
  currency?: string;
  deadline?: string | null;
}): Promise<FinanceGoal> {
  const admin = getRadarAdminClient();
  const slug = slugifyToken(params.name);
  const { data, error } = await admin
    .from('finance_goals')
    .upsert(
      {
        profile_id: params.profileId,
        name: params.name.trim(),
        slug,
        target_amount: params.targetAmount,
        currency: (params.currency || 'IDR').toUpperCase(),
        deadline: params.deadline || null,
      },
      { onConflict: 'profile_id,slug' }
    )
    .select('*')
    .single();
  if (error || !data) {
    throw new Error(`Failed to save goal: ${error?.message || 'unknown'}`);
  }
  return data as FinanceGoal;
}

export async function addFinanceGoalProgress(
  profileId: string,
  nameOrSlug: string,
  deltaAmount: number
): Promise<FinanceGoal | null> {
  const admin = getRadarAdminClient();
  const slug = slugifyToken(nameOrSlug);
  const { data: existing } = await admin
    .from('finance_goals')
    .select('*')
    .eq('profile_id', profileId)
    .or(`slug.eq.${slug},name.ilike.%${nameOrSlug.replace(/[%_,]/g, '')}%`)
    .limit(1)
    .maybeSingle();

  if (!existing) return null;
  const nextAmount = Math.max(0, Number(existing.current_amount || 0) + deltaAmount);
  const { data: updated, error } = await admin
    .from('finance_goals')
    .update({ current_amount: nextAmount })
    .eq('id', existing.id)
    .eq('profile_id', profileId)
    .select('*')
    .single();

  if (error || !updated) return null;
  return updated as FinanceGoal;
}

// ============================================================================
// RECURRING BILLS & REMINDERS
// ============================================================================
export interface FinanceBill {
  id: string;
  profile_id: string;
  name: string;
  slug: string;
  amount: number;
  currency: string;
  category: string;
  due_day: number;
  last_paid_ym: string | null;
  is_active: boolean;
}

export function getJakartaDateParts(now = new Date()): {
  ym: string;
  ymd: string;
  day: number;
  weekday: number;
} {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const y = parts.find((p) => p.type === 'year')?.value || '2026';
  const m = parts.find((p) => p.type === 'month')?.value || '01';
  const d = parts.find((p) => p.type === 'day')?.value || '01';

  const jakartaOffsetMs = 7 * 60 * 60 * 1000;
  const local = new Date(now.getTime() + jakartaOffsetMs);
  return {
    ym: `${y}-${m}`,
    ymd: `${y}-${m}-${d}`,
    day: Number(d),
    weekday: local.getUTCDay(),
  };
}

export async function listFinanceBills(profileId: string): Promise<FinanceBill[]> {
  const admin = getRadarAdminClient();
  const { data } = await admin
    .from('finance_bills')
    .select('*')
    .eq('profile_id', profileId)
    .eq('is_active', true)
    .order('due_day', { ascending: true });
  return (data || []) as FinanceBill[];
}

export async function upsertFinanceBill(params: {
  profileId: string;
  name: string;
  amount: number;
  dueDay: number;
  currency?: string;
  category?: string;
}): Promise<FinanceBill> {
  const admin = getRadarAdminClient();
  const slug = slugifyToken(params.name);
  const safeDay = Math.min(31, Math.max(1, Math.round(params.dueDay)));
  const { data, error } = await admin
    .from('finance_bills')
    .upsert(
      {
        profile_id: params.profileId,
        name: params.name.trim(),
        slug,
        amount: params.amount,
        currency: (params.currency || 'IDR').toUpperCase(),
        category: (params.category || 'bills').toLowerCase(),
        due_day: safeDay,
        is_active: true,
      },
      { onConflict: 'profile_id,slug' }
    )
    .select('*')
    .single();
  if (error || !data) {
    throw new Error(`Failed to save bill: ${error?.message || 'unknown'}`);
  }
  return data as FinanceBill;
}

export async function markFinanceBillPaid(
  profileId: string,
  billIdOrPrefix: string
): Promise<{ bill: FinanceBill; transaction: FinanceTransaction } | null> {
  const admin = getRadarAdminClient();
  const { data: bills } = await admin
    .from('finance_bills')
    .select('*')
    .eq('profile_id', profileId)
    .eq('is_active', true);

  const target = (bills || []).find(
    (b: { id: string; slug: string }) =>
      b.id === billIdOrPrefix ||
      b.id.startsWith(billIdOrPrefix) ||
      b.slug === slugifyToken(billIdOrPrefix)
  ) as FinanceBill | undefined;

  if (!target) return null;
  const { ym } = getJakartaDateParts();

  await admin
    .from('finance_bills')
    .update({ last_paid_ym: ym })
    .eq('id', target.id)
    .eq('profile_id', profileId);

  const transaction = await recordFinanceTransaction({
    profileId,
    txType: 'expense',
    amount: Number(target.amount),
    currency: target.currency,
    category: target.category || 'bills',
    note: `Bill: ${target.name}`,
    source: 'telegram',
  });

  return { bill: { ...target, last_paid_ym: ym }, transaction };
}

// ============================================================================
// RECEIPT / TRANSFER OCR (Uses AI_API_KEY if configured)
// ============================================================================
export async function extractReceiptTransaction(
  base64: string,
  mimeType: string
): Promise<{
  tx_type: 'income' | 'expense';
  amount: number;
  currency: 'IDR' | 'USD';
  category: string;
  note: string;
} | null> {
  const apiKey = process.env.AI_API_KEY?.trim();
  const provider = (process.env.AI_PROVIDER || 'gemini').toLowerCase();
  const model = process.env.AI_MODEL || (provider === 'openai' ? 'gpt-4o-mini' : 'gemini-2.5-flash');
  if (!apiKey || provider === 'none') return null;

  const prompt =
    'Extract transaction details from this receipt or transfer screenshot. Return ONLY valid JSON with keys: tx_type ("expense" or "income"), amount (number, total amount), currency ("IDR" or "USD"), category (single lowercase word like makan, transport, belanja, bills, freelance), note (short merchant/description).';

  try {
    let rawText = '';
    if (provider === 'gemini') {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: prompt },
                  { inline_data: { mime_type: mimeType, data: base64 } },
                ],
              },
            ],
            generationConfig: { responseMimeType: 'application/json' },
          }),
        }
      );
      if (!res.ok) return null;
      const json = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      rawText = json.candidates?.[0]?.content?.parts?.[0]?.text || '';
    } else if (provider === 'openai' || provider === 'openai_compatible') {
      const baseUrl = (process.env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '');
      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            {
              role: 'user',
              content: [
                { type: 'text', text: prompt },
                { type: 'image_url', image_url: { url: `data:${mimeType};base64,${base64}` } },
              ],
            },
          ],
          response_format: { type: 'json_object' },
        }),
      });
      if (!res.ok) return null;
      const json = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      rawText = json.choices?.[0]?.message?.content || '';
    }

    if (!rawText) return null;
    const cleaned = rawText.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(cleaned) as {
      tx_type?: string;
      amount?: number | string;
      currency?: string;
      category?: string;
      note?: string;
    };
    const num = Number(parsed.amount);
    if (!Number.isFinite(num) || num <= 0) return null;

    return {
      tx_type: parsed.tx_type === 'income' ? 'income' : 'expense',
      amount: num,
      currency: String(parsed.currency || '').toUpperCase() === 'USD' ? 'USD' : 'IDR',
      category: String(parsed.category || 'general')
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, '') || 'general',
      note: String(parsed.note || '').slice(0, 200),
    };
  } catch {
    return null;
  }
}

export async function deleteFinanceTransaction(
  profileId: string,
  idOrPrefix: 'last' | string
): Promise<FinanceTransaction | null> {
  const admin = getRadarAdminClient();
  if (idOrPrefix === 'last') {
    const { data: latest } = await admin
      .from('finance_transactions')
      .select('*')
      .eq('profile_id', profileId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!latest) return null;
    await admin
      .from('finance_transactions')
      .delete()
      .eq('id', latest.id)
      .eq('profile_id', profileId);
    return latest as FinanceTransaction;
  }

  const clean = idOrPrefix.trim().toLowerCase();
  const { data: candidates } = await admin
    .from('finance_transactions')
    .select('*')
    .eq('profile_id', profileId)
    .order('created_at', { ascending: false })
    .limit(50);

  const match = (candidates || []).find(
    (row: { id: string }) => row.id.toLowerCase() === clean || row.id.toLowerCase().startsWith(clean)
  );
  if (!match) return null;

  await admin
    .from('finance_transactions')
    .delete()
    .eq('id', match.id)
    .eq('profile_id', profileId);

  return match as FinanceTransaction;
}
