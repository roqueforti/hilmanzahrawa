import { getAuthorizedEmails, getRadarAdminClient } from './auth';
import {
  deleteFinanceBudget,
  deleteFinanceTransaction,
  formatMoney,
  getFinanceSummary,
  parseFinanceCommandArgs,
  parseMoneyAmount,
  recordFinanceTransaction,
  upsertFinanceBudget,
} from './finance';
import { loadRadarProfileById } from './profile';
import { buildMorningBriefingHtml } from './morning-motivation';
import { syncAllSources } from './sync';
import { escapeTelegramHtml } from './telegram';

const APP_BASE_URL = (process.env.APP_URL || 'https://hilmanzahrawa.vercel.app').replace(/\/+$/, '');

export const MAIN_HOME_KEYBOARD = {
  keyboard: [[{ text: 'Job Finding' }, { text: 'Finance' }, { text: 'Menu Utama' }]],
  resize_keyboard: true,
  is_persistent: true,
};

export const JOB_MENU_KEYBOARD = {
  keyboard: [
    [{ text: 'Top Jobs' }, { text: 'Sync Jobs' }, { text: 'Cari Job' }],
    [{ text: 'Saved' }, { text: 'Applications' }],
    [{ text: 'Pindah ke Finance' }, { text: 'Menu Utama' }],
  ],
  resize_keyboard: true,
  is_persistent: true,
};

export const FINANCE_MENU_KEYBOARD = {
  keyboard: [
    [{ text: 'Saldo' }, { text: 'Rekap' }, { text: 'Riwayat' }],
    [{ text: 'Catat Keluar' }, { text: 'Catat Masuk' }, { text: 'Undo' }],
    [{ text: 'Budget' }, { text: 'Pindah ke Job' }, { text: 'Menu Utama' }],
  ],
  resize_keyboard: true,
  is_persistent: true,
};

const BUTTON_TO_COMMAND: Record<string, string> = {
  'job finding': '/menu_job',
  'pindah ke job': '/menu_job',
  'finance': '/menu_finance',
  'pindah ke finance': '/menu_finance',
  'menu utama': '/menu',
  'top jobs': '/radar',
  'sync jobs': '/sync',
  'cari job': '/prompt_search',
  'saved': '/saved',
  'applications': '/apps',
  'menu': '/menu',
  'saldo': '/saldo',
  'rekap': '/rekap',
  'riwayat': '/riwayat',
  'undo': '/undo',
  'catat keluar': '/prompt_out',
  'catat masuk': '/prompt_in',
  'budget': '/budgets',
};

async function getPrimaryRadarProfileId(): Promise<string | null> {
  const admin = getRadarAdminClient();
  const allowed = getAuthorizedEmails();

  if (allowed.length > 0) {
    const { data: byEmail } = await admin
      .from('profiles')
      .select('id')
      .in('email', allowed)
      .limit(1)
      .maybeSingle();
    if (byEmail?.id) return byEmail.id;
  }

  const { data: first } = await admin
    .from('profiles')
    .select('id')
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle();

  return first?.id || null;
}

export function buildTelegramHelpText(): string {
  return [
    '<b>Personal Job Radar &amp; Finance Bot</b>',
    '',
    '<b>Job Radar Commands</b>',
    '<code>/radar</code> — Top 5 lowongan cocok &amp; ringkasan',
    '<code>/sync</code> — Tarik lowongan terbaru sekarang',
    '<code>/search nextjs</code> — Cari lowongan aktif berdasarkan keyword',
    '<code>/saved</code> — Lihat daftar lowongan tersimpan',
    '<code>/apps</code> — Ringkasan pipeline lamaran kerja',
    '',
    '<b>Finance Commands</b>',
    '<code>/out 35k makan siang</code> — Catat pengeluaran',
    '<code>/in 5jt freelance client</code> — Catat pemasukan (support <code>k/rb/jt/$</code>)',
    '<code>/saldo</code> — Ringkasan pemasukan, pengeluaran &amp; net bulan ini',
    '<code>/rekap [hari|minggu|bulan|semua]</code> — Breakdown kategori &amp; budget',
    '<code>/budget makan 1.5jt</code> — Pasang batas budget bulanan',
    '<code>/riwayat [10]</code> — Transaksi terakhir (dengan ID pendek)',
    '<code>/undo</code> atau <code>/hapus a1b2c3</code> — Hapus transaksi terakhir / by ID',
    '',
    `<a href="${APP_BASE_URL}/radar">Dashboard Radar</a> · <a href="${APP_BASE_URL}/radar/finance">Dashboard Finance</a>`,
  ].join('\n');
}

export interface TelegramCommandReply {
  text: string;
  replyMarkup: Record<string, unknown>;
}

const REPLY_PROMPT_PREFIXES: Array<{ marker: string; cmd: string }> = [
  { marker: '[INPUT_OUT]', cmd: '/out' },
  { marker: '[INPUT_IN]', cmd: '/in' },
  { marker: '[INPUT_SEARCH]', cmd: '/search' },
  { marker: '[INPUT_BUDGET]', cmd: '/budget' },
];

export async function handleTelegramBotCommand(
  rawText: string,
  replyToText?: string
): Promise<TelegramCommandReply> {
  const trimmed = (rawText || '').trim();
  if (!trimmed) {
    return { text: buildTelegramHelpText(), replyMarkup: MAIN_HOME_KEYBOARD };
  }

  const cleanLabel = trimmed.replace(/^[^a-z0-9/]+/i, '').toLowerCase();
  const mapped = BUTTON_TO_COMMAND[cleanLabel];

  let text = mapped || trimmed;
  if (!mapped && !trimmed.startsWith('/') && replyToText) {
    const matchedPrompt = REPLY_PROMPT_PREFIXES.find((p) => replyToText.includes(p.marker));
    if (matchedPrompt) {
      text = `${matchedPrompt.cmd} ${trimmed}`;
    }
  }

  // Strip optional @botname suffix from slash command
  const parts = text.split(/\s+/);
  const cmd = parts[0].toLowerCase().replace(/@[a-z0-9_]+$/i, '');
  const args = parts.slice(1).join(' ').trim();

  if (cmd === '/start' || cmd === '/help' || cmd === '/menu') {
    return { text: buildTelegramHelpText(), replyMarkup: MAIN_HOME_KEYBOARD };
  }

  if (cmd === '/motivasi') {
    const m = await buildMorningBriefingHtml();
    return { text: m.html, replyMarkup: MAIN_HOME_KEYBOARD };
  }

  if (cmd === '/prompt_out') {
    return {
      text: '[INPUT_OUT] Ketik &amp; balas pesan ini dengan format:\n<code>nominal kategori catatan</code>\nContoh: <code>35k makan warteg</code>',
      replyMarkup: { force_reply: true, input_field_placeholder: '35k makan siang' },
    };
  }

  if (cmd === '/prompt_in') {
    return {
      text: '[INPUT_IN] Ketik &amp; balas pesan ini dengan format:\n<code>nominal kategori catatan</code>\nContoh: <code>5jt freelance client</code>',
      replyMarkup: { force_reply: true, input_field_placeholder: '5jt freelance client' },
    };
  }

  if (cmd === '/prompt_search') {
    return {
      text: '[INPUT_SEARCH] Ketik &amp; balas kata kunci lowongan yang ingin dicari:\nContoh: <code>nextjs</code> atau <code>laravel</code>',
      replyMarkup: { force_reply: true, input_field_placeholder: 'nextjs' },
    };
  }

  if (cmd === '/menu_job') {
    return {
      text: [
        '<b>Menu Job Finding</b>',
        'Pilih tombol di bawah:',
        '• <code>/radar</code> — Top 5 lowongan cocok',
        '• <code>/sync</code> — Tarik lowongan terbaru',
        '• <code>/search nextjs</code> — Cari keyword',
        '• <code>/saved</code> · <code>/apps</code>',
      ].join('\n'),
      replyMarkup: JOB_MENU_KEYBOARD,
    };
  }

  if (cmd === '/menu_finance') {
    return {
      text: [
        '<b>Menu Finance Pribadi</b>',
        'Pilih tombol di bawah:',
        '• <code>/out 35k makan siang</code> — Catat pengeluaran',
        '• <code>/in 5jt freelance</code> — Catat pemasukan',
        '• <code>/saldo</code> · <code>/rekap</code> · <code>/riwayat</code>',
        '• <code>/budget makan 1.5jt</code> · <code>/undo</code>',
      ].join('\n'),
      replyMarkup: FINANCE_MENU_KEYBOARD,
    };
  }

  const profileId = await getPrimaryRadarProfileId();
  if (!profileId) {
    return {
      text: `Profil belum terinisialisasi. Login sekali di <a href="${APP_BASE_URL}/radar/login">Personal Job Radar</a> dulu ya.`,
      replyMarkup: MAIN_HOME_KEYBOARD,
    };
  }

  // =========================================================================
  // JOB RADAR COMMANDS
  // =========================================================================
  if (cmd === '/radar' || cmd === '/jobs') {
    const admin = getRadarAdminClient();
    const [{ count: activeCount }, { data: topMatches }] = await Promise.all([
      admin
        .from('jobs')
        .select('id', { count: 'exact', head: true })
        .eq('is_duplicate', false)
        .eq('job_status', 'ACTIVE'),
      admin
        .from('job_matches')
        .select(
          'match_score, match_category, jobs!inner(id, title, company_name, employment_type, location_restriction_status, compensation_type, salary_min, salary_currency, job_status, is_duplicate)'
        )
        .eq('profile_id', profileId)
        .eq('jobs.job_status', 'ACTIVE')
        .eq('jobs.is_duplicate', false)
        .neq('location_eligibility', 'INELIGIBLE')
        .order('match_score', { ascending: false })
        .limit(5),
    ]);

    const lines = [`<b>Job Radar Summary</b> (${activeCount ?? 0} active jobs)`];
    if (!topMatches || topMatches.length === 0) {
      lines.push('', 'Belum ada lowongan ter-score. Jalankan <code>/sync</code> untuk menarik lowongan.');
      return { text: lines.join('\n'), replyMarkup: JOB_MENU_KEYBOARD };
    }

    lines.push('', '<b>Top 5 Eligible / Unclear Matches:</b>');
    for (const row of topMatches as unknown as Array<{
      match_score: number;
      match_category: string;
      jobs: {
        id: string;
        title: string;
        company_name: string;
        employment_type: string;
        location_restriction_status: string;
      };
    }>) {
      const j = row.jobs;
      lines.push(
        `• <b>${row.match_score}%</b> <a href="${APP_BASE_URL}/radar/jobs/${j.id}">${escapeTelegramHtml(j.title)}</a> — ${escapeTelegramHtml(j.company_name)} (<code>${escapeTelegramHtml(j.employment_type)}</code> · ${escapeTelegramHtml(j.location_restriction_status)})`
      );
    }
    return { text: lines.join('\n'), replyMarkup: JOB_MENU_KEYBOARD };
  }

  if (cmd === '/sync') {
    const profile = await loadRadarProfileById(profileId);
    const summaries = await syncAllSources({ profile, triggerType: 'MANUAL' });
    const lines = ['<b>Radar Sync Complete</b>'];
    let totalNew = 0;
    let totalFetched = 0;
    for (const s of summaries) {
      totalNew += s.new_jobs;
      totalFetched += s.jobs_fetched;
      lines.push(
        `• <b>${escapeTelegramHtml(s.source_name)}</b>: ${s.status} (fetched ${s.jobs_fetched}, new ${s.new_jobs}, dup ${s.duplicate_jobs})`
      );
    }
    lines.push('', `Total: ${totalFetched} fetched, <b>${totalNew} new</b>. Kirim <code>/radar</code> untuk lihat top matches.`);
    return { text: lines.join('\n'), replyMarkup: JOB_MENU_KEYBOARD };
  }

  if (cmd === '/search' || cmd === '/cari') {
    if (!args) {
      return {
        text: 'Contoh pemakaian: <code>/search nextjs</code> atau <code>/search laravel</code>',
        replyMarkup: JOB_MENU_KEYBOARD,
      };
    }
    const admin = getRadarAdminClient();
    const safePattern = `%${args.replace(/[%_,]/g, '')}%`;
    const { data: jobs } = await admin
      .from('jobs')
      .select('id, title, company_name, employment_type, location_restriction_status')
      .eq('is_duplicate', false)
      .eq('job_status', 'ACTIVE')
      .or(`title.ilike.${safePattern},company_name.ilike.${safePattern},description.ilike.${safePattern}`)
      .order('first_seen_at', { ascending: false })
      .limit(5);

    if (!jobs || jobs.length === 0) {
      return {
        text: `Tidak ada lowongan aktif untuk keyword <code>${escapeTelegramHtml(args)}</code>.`,
        replyMarkup: JOB_MENU_KEYBOARD,
      };
    }
    const lines = [`<b>Search: ${escapeTelegramHtml(args)}</b>`];
    for (const j of jobs) {
      lines.push(
        `• <a href="${APP_BASE_URL}/radar/jobs/${j.id}">${escapeTelegramHtml(j.title)}</a> — ${escapeTelegramHtml(j.company_name)} (<code>${escapeTelegramHtml(j.employment_type)}</code> · ${escapeTelegramHtml(j.location_restriction_status)})`
      );
    }
    return { text: lines.join('\n'), replyMarkup: JOB_MENU_KEYBOARD };
  }

  if (cmd === '/saved') {
    const admin = getRadarAdminClient();
    const { data: saved } = await admin
      .from('saved_jobs')
      .select('priority, jobs!inner(id, title, company_name)')
      .eq('profile_id', profileId)
      .order('created_at', { ascending: false })
      .limit(6);

    if (!saved || saved.length === 0) {
      return { text: 'Belum ada lowongan tersimpan.', replyMarkup: JOB_MENU_KEYBOARD };
    }
    const lines = ['<b>Saved Jobs</b>'];
    for (const item of saved as unknown as Array<{
      priority: string;
      jobs: { id: string; title: string; company_name: string };
    }>) {
      lines.push(
        `• [${escapeTelegramHtml(item.priority)}] <a href="${APP_BASE_URL}/radar/jobs/${item.jobs.id}">${escapeTelegramHtml(item.jobs.title)}</a> — ${escapeTelegramHtml(item.jobs.company_name)}`
      );
    }
    return { text: lines.join('\n'), replyMarkup: JOB_MENU_KEYBOARD };
  }

  if (cmd === '/apps' || cmd === '/tracker') {
    const admin = getRadarAdminClient();
    const { data: apps } = await admin
      .from('applications')
      .select('application_status, jobs!inner(id, title, company_name)')
      .eq('profile_id', profileId)
      .order('updated_at', { ascending: false })
      .limit(15);

    if (!apps || apps.length === 0) {
      return { text: 'Pipeline lamaran masih kosong.', replyMarkup: JOB_MENU_KEYBOARD };
    }
    const counts: Record<string, number> = {};
    for (const a of apps as Array<{ application_status: string }>) {
      counts[a.application_status] = (counts[a.application_status] || 0) + 1;
    }
    const summaryLine = Object.entries(counts)
      .map(([k, v]) => `${k}: <b>${v}</b>`)
      .join(' · ');

    const lines = ['<b>Application Tracker</b>', summaryLine, ''];
    for (const a of (apps as unknown as Array<{
      application_status: string;
      jobs: { id: string; title: string; company_name: string };
    }>).slice(0, 5)) {
      lines.push(
        `• <code>${escapeTelegramHtml(a.application_status)}</code> — <a href="${APP_BASE_URL}/radar/jobs/${a.jobs.id}">${escapeTelegramHtml(a.jobs.title)}</a> (${escapeTelegramHtml(a.jobs.company_name)})`
      );
    }
    return { text: lines.join('\n'), replyMarkup: JOB_MENU_KEYBOARD };
  }

  // =========================================================================
  // PERSONAL FINANCE COMMANDS
  // =========================================================================
  if (cmd === '/out' || cmd === '/keluar' || cmd === '/catat') {
    const parsed = parseFinanceCommandArgs(args);
    if (!parsed) {
      return {
        text: 'Format: <code>/out &lt;nominal&gt; &lt;kategori&gt; [catatan]</code>\nContoh: <code>/out 35k makan siang warteg</code>',
        replyMarkup: FINANCE_MENU_KEYBOARD,
      };
    }
    const tx = await recordFinanceTransaction({
      profileId,
      txType: 'expense',
      amount: parsed.parsedAmount.amount,
      currency: parsed.parsedAmount.currency,
      category: parsed.category,
      note: parsed.note,
      source: 'telegram',
    });

    const summary = await getFinanceSummary(profileId, 'month');
    const budget = summary.budgets.find((b) => b.category === tx.category && b.currency === tx.currency);
    const catSpent = summary.expenseByCategory[`${tx.category}:${tx.currency}`]?.amount || 0;

    const lines = [
      `<b>Pengeluaran Tercatat</b> (ID: <code>${tx.id.slice(0, 6)}</code>)`,
      `Nominal: <b>-${formatMoney(tx.amount, tx.currency)}</b>`,
      `Kategori: <code>${escapeTelegramHtml(tx.category)}</code>`,
    ];
    if (tx.note) lines.push(`Catatan: ${escapeTelegramHtml(tx.note)}`);
    if (budget) {
      const pct = Math.round((catSpent / Number(budget.monthly_limit)) * 100);
      lines.push(
        `Budget ${escapeTelegramHtml(tx.category)} bulan ini: ${formatMoney(catSpent, tx.currency)} / ${formatMoney(budget.monthly_limit, tx.currency)} (${pct}%)`
      );
    }
    return { text: lines.join('\n'), replyMarkup: FINANCE_MENU_KEYBOARD };
  }

  if (cmd === '/in' || cmd === '/masuk') {
    const parsed = parseFinanceCommandArgs(args);
    if (!parsed) {
      return {
        text: 'Format: <code>/in &lt;nominal&gt; &lt;kategori&gt; [catatan]</code>\nContoh: <code>/in 5jt freelance nextjs</code> atau <code>/in $400 project</code>',
        replyMarkup: FINANCE_MENU_KEYBOARD,
      };
    }
    const tx = await recordFinanceTransaction({
      profileId,
      txType: 'income',
      amount: parsed.parsedAmount.amount,
      currency: parsed.parsedAmount.currency,
      category: parsed.category,
      note: parsed.note,
      source: 'telegram',
    });

    const lines = [
      `<b>Pemasukan Tercatat</b> (ID: <code>${tx.id.slice(0, 6)}</code>)`,
      `Nominal: <b>+${formatMoney(tx.amount, tx.currency)}</b>`,
      `Kategori: <code>${escapeTelegramHtml(tx.category)}</code>`,
    ];
    if (tx.note) lines.push(`Catatan: ${escapeTelegramHtml(tx.note)}`);
    return { text: lines.join('\n'), replyMarkup: FINANCE_MENU_KEYBOARD };
  }

  if (cmd === '/saldo' || cmd === '/balance') {
    const [month, all] = await Promise.all([
      getFinanceSummary(profileId, 'month'),
      getFinanceSummary(profileId, 'all'),
    ]);

    const lines = ['<b>Ringkasan Saldo &amp; Cashflow</b>'];
    const monthCurrs = Object.keys(month.byCurrency);
    if (monthCurrs.length === 0) {
      lines.push('', 'Belum ada transaksi bulan ini.');
    } else {
      lines.push('', '<b>Bulan Ini:</b>');
      for (const curr of monthCurrs) {
        const s = month.byCurrency[curr];
        lines.push(
          `• [${curr}] Masuk: <b>+${formatMoney(s.income, curr)}</b> | Keluar: <b>-${formatMoney(s.expense, curr)}</b> | Net: <b>${formatMoney(s.net, curr)}</b>`
        );
      }
    }

    const allCurrs = Object.keys(all.byCurrency);
    if (allCurrs.length > 0) {
      lines.push('', '<b>Total Keseluruhan:</b>');
      for (const curr of allCurrs) {
        const s = all.byCurrency[curr];
        lines.push(`• [${curr}] Net Saldo Tercatat: <b>${formatMoney(s.net, curr)}</b>`);
      }
    }
    lines.push('', `<a href="${APP_BASE_URL}/radar/finance">Buka Finance Dashboard</a>`);
    return { text: lines.join('\n'), replyMarkup: FINANCE_MENU_KEYBOARD };
  }

  if (cmd === '/rekap' || cmd === '/summary') {
    const periodMap: Record<string, 'today' | 'week' | 'month' | 'all'> = {
      hari: 'today',
      today: 'today',
      minggu: 'week',
      week: 'week',
      bulan: 'month',
      month: 'month',
      semua: 'all',
      all: 'all',
    };
    const period = periodMap[args.toLowerCase()] || 'month';
    const summary = await getFinanceSummary(profileId, period);

    const labelMap = {
      today: 'Hari Ini',
      week: 'Minggu Ini',
      month: 'Bulan Ini',
      all: 'Semua Waktu',
    };

    const lines = [`<b>Rekap Keuangan (${labelMap[period]})</b> — ${summary.count} transaksi`];
    const currs = Object.keys(summary.byCurrency);
    if (currs.length === 0) {
      lines.push('', 'Belum ada data transaksi pada periode ini.');
      return { text: lines.join('\n'), replyMarkup: FINANCE_MENU_KEYBOARD };
    }

    for (const curr of currs) {
      const s = summary.byCurrency[curr];
      lines.push(
        `• [${curr}] Masuk: +${formatMoney(s.income, curr)} | Keluar: -${formatMoney(s.expense, curr)} | Net: <b>${formatMoney(s.net, curr)}</b>`
      );
    }

    const catEntries = Object.entries(summary.expenseByCategory).sort(
      (a, b) => b[1].amount - a[1].amount
    );
    if (catEntries.length > 0) {
      lines.push('', '<b>Pengeluaran per Kategori:</b>');
      for (const [key, val] of catEntries.slice(0, 10)) {
        const cat = key.split(':')[0];
        const budget = summary.budgets.find((b) => b.category === cat && b.currency === val.currency);
        const budgetInfo = budget
          ? ` / ${formatMoney(budget.monthly_limit, val.currency)} (${Math.round((val.amount / Number(budget.monthly_limit)) * 100)}%)`
          : '';
        lines.push(`• <code>${escapeTelegramHtml(cat)}</code>: ${formatMoney(val.amount, val.currency)}${budgetInfo}`);
      }
    }
    return { text: lines.join('\n'), replyMarkup: FINANCE_MENU_KEYBOARD };
  }

  if (cmd === '/budgets') {
    const summary = await getFinanceSummary(profileId, 'month');
    if (summary.budgets.length === 0) {
      return {
        text: 'Belum ada budget bulanan yang diset.\nPasang dengan: <code>/budget &lt;kategori&gt; &lt;limit&gt;</code>',
        replyMarkup: FINANCE_MENU_KEYBOARD,
      };
    }
    const lines = ['<b>Budget Bulanan Aktif</b>'];
    for (const b of summary.budgets) {
      const spent = summary.expenseByCategory[`${b.category}:${b.currency}`]?.amount || 0;
      const pct = Math.round((spent / Number(b.monthly_limit)) * 100);
      lines.push(
        `• <code>${escapeTelegramHtml(b.category)}</code>: ${formatMoney(spent, b.currency)} / <b>${formatMoney(b.monthly_limit, b.currency)}</b> (${pct}%)`
      );
    }
    lines.push('', 'Set/ubah: <code>/budget kategori limit</code> · Hapus: <code>/delbudget kategori</code>');
    return { text: lines.join('\n'), replyMarkup: FINANCE_MENU_KEYBOARD };
  }

  if (cmd === '/delbudget') {
    if (!args) {
      return { text: 'Format: <code>/delbudget &lt;kategori&gt;</code>', replyMarkup: FINANCE_MENU_KEYBOARD };
    }
    const ok = await deleteFinanceBudget(profileId, args);
    return {
      text: ok
        ? `Budget <code>${escapeTelegramHtml(args.toLowerCase())}</code> dihapus.`
        : `Budget <code>${escapeTelegramHtml(args.toLowerCase())}</code> tidak ditemukan.`,
      replyMarkup: FINANCE_MENU_KEYBOARD,
    };
  }

  if (cmd === '/budget') {
    const tokens = args.split(/\s+/).filter(Boolean);
    if (tokens.length < 2) {
      return {
        text: 'Format: <code>/budget &lt;kategori&gt; &lt;limit&gt;</code>\nContoh: <code>/budget makan 1.5jt</code>',
        replyMarkup: FINANCE_MENU_KEYBOARD,
      };
    }
    const category = tokens[0];
    const parsed = parseMoneyAmount(tokens[1]);
    if (!parsed) {
      return {
        text: 'Nominal budget tidak valid. Contoh: <code>/budget makan 1.5jt</code>',
        replyMarkup: FINANCE_MENU_KEYBOARD,
      };
    }
    const saved = await upsertFinanceBudget(profileId, category, parsed.amount, parsed.currency);
    return {
      text: `Budget bulanan <code>${escapeTelegramHtml(saved.category)}</code> diset ke <b>${formatMoney(saved.monthly_limit, saved.currency)}</b>.`,
      replyMarkup: FINANCE_MENU_KEYBOARD,
    };
  }

  if (cmd === '/riwayat' || cmd === '/history') {
    const limit = Math.min(Math.max(Number(args) || 7, 1), 15);
    const summary = await getFinanceSummary(profileId, 'all');
    const items = summary.recent.slice(0, limit);
    if (items.length === 0) {
      return { text: 'Belum ada riwayat transaksi.', replyMarkup: FINANCE_MENU_KEYBOARD };
    }
    const lines = [`<b>${items.length} Transaksi Terakhir</b>`];
    for (const tx of items) {
      const sign = tx.tx_type === 'income' ? '+' : '-';
      const notePart = tx.note ? ` — ${escapeTelegramHtml(tx.note)}` : '';
      lines.push(
        `• <code>${tx.id.slice(0, 6)}</code> <b>${sign}${formatMoney(tx.amount, tx.currency)}</b> [<code>${escapeTelegramHtml(tx.category)}</code>]${notePart}`
      );
    }
    lines.push('', 'Hapus salah input: <code>/undo</code> atau <code>/hapus &lt;id&gt;</code>');
    return { text: lines.join('\n'), replyMarkup: FINANCE_MENU_KEYBOARD };
  }

  if (cmd === '/undo' || cmd === '/hapus') {
    const target = cmd === '/undo' ? 'last' : args;
    if (!target) {
      return {
        text: 'Format: <code>/undo</code> atau <code>/hapus &lt;6-char-id&gt;</code>',
        replyMarkup: FINANCE_MENU_KEYBOARD,
      };
    }
    const deleted = await deleteFinanceTransaction(profileId, target);
    if (!deleted) {
      return { text: 'Transaksi tidak ditemukan.', replyMarkup: FINANCE_MENU_KEYBOARD };
    }
    const sign = deleted.tx_type === 'income' ? '+' : '-';
    return {
      text: `Dihapus: <code>${deleted.id.slice(0, 6)}</code> <b>${sign}${formatMoney(deleted.amount, deleted.currency)}</b> [<code>${escapeTelegramHtml(deleted.category)}</code>]`,
      replyMarkup: FINANCE_MENU_KEYBOARD,
    };
  }

  return {
    text: `Perintah <code>${escapeTelegramHtml(cmd)}</code> tidak dikenal.\n\n${buildTelegramHelpText()}`,
    replyMarkup: MAIN_HOME_KEYBOARD,
  };
}
