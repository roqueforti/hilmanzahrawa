import { getAuthorizedEmails, getRadarAdminClient } from './auth';
import {
  addFinanceGoalProgress,
  deleteFinanceBudget,
  deleteFinanceTransaction,
  formatMoney,
  getFinanceSummary,
  getJakartaDateParts,
  listFinanceBills,
  listFinanceGoals,
  parseFinanceCommandArgs,
  parseMoneyAmount,
  recordFinanceTransaction,
  upsertFinanceBill,
  upsertFinanceBudget,
  upsertFinanceGoal,
} from './finance';
import { loadRadarProfileById } from './profile';
import {
  addRoutineHabit,
  formatRoutineTelegramMessage,
  getRoutineDashboardData,
} from './routine';
import { buildMorningBriefingHtml } from './morning-motivation';
import {
  classifyOrganizationCategory,
  parseOrgCategoryFilter,
} from './org-classifier';
import {
  addDailyTask,
  buildEveningWrapUp,
  calculateFreelanceRateHtml,
  formatDailyTasksMessage,
  generateQuickInvoice,
  getStravaSummaryHtml,
  importJobFromTelegram,
  listTodayTasks,
  toggleDailyTask,
} from './superbot';
import { syncAllSources } from './sync';
import { escapeTelegramHtml } from './telegram';

const APP_BASE_URL = (process.env.APP_URL || 'https://hilmanzahrawa.vercel.app').replace(/\/+$/, '');

export const MAIN_HOME_KEYBOARD = {
  keyboard: [
    [{ text: 'Job Finding' }, { text: 'Finance' }],
    [{ text: 'Routine 2027' }, { text: 'Daily To-Do' }, { text: 'Rekap Malam' }],
    [{ text: 'Strava' }, { text: 'Rate USD' }, { text: 'Menu Utama' }],
  ],
  resize_keyboard: true,
  is_persistent: true,
};

export const JOB_MENU_KEYBOARD = {
  keyboard: [
    [{ text: 'Top Jobs' }, { text: 'Sync Jobs' }, { text: 'Cari Job' }],
    [{ text: 'Import Job' }, { text: 'Saved' }, { text: 'Applications' }],
    [{ text: 'Pindah ke Finance' }, { text: 'Menu Utama' }],
  ],
  resize_keyboard: true,
  is_persistent: true,
};

export const FINANCE_MENU_KEYBOARD = {
  keyboard: [
    [{ text: 'Saldo' }, { text: 'Rekap' }, { text: 'Riwayat' }],
    [{ text: 'Catat Keluar' }, { text: 'Catat Masuk' }, { text: 'Undo' }],
    [{ text: 'Budget' }, { text: 'Target' }, { text: 'Tagihan' }],
    [{ text: 'Pindah ke Job' }, { text: 'Menu Utama' }],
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
  'import job': '/prompt_import',
  'saved': '/saved',
  'applications': '/apps',
  'daily to-do': '/todo',
  'routine 2027': '/routine',
  'routine': '/routine',
  'streak 2027': '/streak',
  'rekap malam': '/rekapmalam',
  'rate usd': '/prompt_rate',
  'strava': '/strava',
  'menu': '/menu',
  'saldo': '/saldo',
  'rekap': '/rekap',
  'riwayat': '/riwayat',
  'undo': '/undo',
  'catat keluar': '/prompt_out',
  'catat masuk': '/prompt_in',
  'budget': '/budgets',
  'target': '/goals',
  'tagihan': '/bills',
};

export async function getPrimaryRadarProfileId(): Promise<string | null> {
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
    '<code>/radar</code> — Top 5 lowongan cocok &amp; tombol aksi',
    '<code>/sync</code> — Tarik lowongan terbaru sekarang',
    '<code>/search nextjs</code> — Cari lowongan aktif berdasarkan keyword',
    '<code>/import &lt;url / teks&gt;</code> — Import lowongan Upwork / LinkedIn',
    '<code>/saved</code> · <code>/apps</code> — Saved jobs &amp; tracker',
    '',
    '<b>Finance Commands</b> *(kirim foto struk + caption juga bisa)*',
    '<code>/out 35k makan siang</code> · <code>/in 5jt freelance</code>',
    '<code>/saldo</code> · <code>/rekap [hari|minggu|bulan|semua]</code>',
    '<code>/budgets</code> · <code>/budget makan 1.5jt</code> · <code>/delbudget</code>',
    '<code>/goals</code> · <code>/goal nikah 50jt</code> · <code>/nabung nikah 2jt</code>',
    '<code>/bills</code> · <code>/bill internet 350k 15</code>',
    '<code>/invoice Acme $450 Sprint</code> · <code>/rate $35</code>',
    '<code>/riwayat [10]</code> · <code>/undo</code> · <code>/hapus a1b2c3</code>',
    '',
    '<b>2027 Routine Challenge</b>',
    '<code>/routine</code> — Checklist harian interaktif (Sholat 5 waktu, olahraga, dll)',
    '<code>/streak</code> — Cek streak &amp; hari konsisten 2027',
    '<code>/addhabit &lt;nama&gt;</code> — Tambah kebiasaan baru ke checklist',
    '',
    '<b>Productivity &amp; Morning</b>',
    '<code>/todo [tugas]</code> · <code>/done 1</code> · <code>/rekapmalam</code> · <code>/strava</code> · <code>/motivasi</code>',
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
  { marker: '[INPUT_IMPORT]', cmd: '/import' },
  { marker: '[INPUT_RATE]', cmd: '/rate' },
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

  if (cmd === '/prompt_import') {
    return {
      text: '[INPUT_IMPORT] Paste link / teks lowongan Upwork atau LinkedIn.\nFormat opsional: <code>https://... | Judul | Perusahaan | Deskripsi</code>',
      replyMarkup: { force_reply: true, input_field_placeholder: 'https://www.upwork.com/jobs/... | Next.js Dev' },
    };
  }

  if (cmd === '/prompt_rate') {
    return {
      text: '[INPUT_RATE] Ketik &amp; balas nominal USD yang ingin dihitung ke IDR:\nContoh: <code>$35/hr</code> atau <code>$800</code>',
      replyMarkup: { force_reply: true, input_field_placeholder: '$35/hr' },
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
    const categoryFilter = parseOrgCategoryFilter(args);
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
          'match_score, match_category, jobs!inner(id, title, company_name, description, source_url, employment_type, location_restriction_status, compensation_type, salary_min, salary_currency, job_status, is_duplicate)'
        )
        .eq('profile_id', profileId)
        .eq('jobs.job_status', 'ACTIVE')
        .eq('jobs.is_duplicate', false)
        .neq('location_eligibility', 'INELIGIBLE')
        .order('match_score', { ascending: false })
        .limit(categoryFilter ? 80 : 5),
    ]);

    const typedMatches = (topMatches || []) as unknown as Array<{
      match_score: number;
      match_category: string;
      jobs: {
        id: string;
        title: string;
        company_name: string;
        description: string;
        source_url: string;
        employment_type: string;
        location_restriction_status: string;
      };
    }>;

    const filteredMatches = categoryFilter
      ? typedMatches
          .filter(
            (m) =>
              classifyOrganizationCategory({
                companyName: m.jobs.company_name,
                title: m.jobs.title,
                description: m.jobs.description,
                sourceUrl: m.jobs.source_url,
              }) === categoryFilter
          )
          .slice(0, 5)
      : typedMatches.slice(0, 5);

    const lines = [
      `<b>Job Radar Summary${categoryFilter ? ` (${categoryFilter})` : ''}</b> (${activeCount ?? 0} active jobs)`,
    ];
    if (filteredMatches.length === 0) {
      lines.push(
        '',
        categoryFilter
          ? `Belum ada lowongan kategori <code>${categoryFilter}</code>. Coba <code>/import</code> untuk tambah manual atau <code>/radar</code> untuk semua kategori.`
          : 'Belum ada lowongan ter-score. Jalankan <code>/sync</code> untuk menarik lowongan.'
      );
      return { text: lines.join('\n'), replyMarkup: JOB_MENU_KEYBOARD };
    }

    lines.push('', `<b>Top ${filteredMatches.length} Eligible / Unclear Matches:</b>`);
    for (const row of filteredMatches) {
      const j = row.jobs;
      const orgCat = classifyOrganizationCategory({
        companyName: j.company_name,
        title: j.title,
        description: j.description,
        sourceUrl: j.source_url,
      });
      lines.push(
        `• <b>${row.match_score}%</b> [${orgCat}] <a href="${APP_BASE_URL}/radar/jobs/${j.id}">${escapeTelegramHtml(j.title)}</a> — ${escapeTelegramHtml(j.company_name)} (<code>${escapeTelegramHtml(j.employment_type)}</code>)`
      );
    }
    const topId = filteredMatches[0]?.jobs?.id;
    return {
      text: lines.join('\n'),
      replyMarkup: topId
        ? {
            inline_keyboard: [
              [
                { text: 'Save #1', callback_data: `job_save:${topId}` },
                { text: 'Buat Proposal #1', callback_data: `job_prop:${topId}` },
              ],
            ],
          }
        : JOB_MENU_KEYBOARD,
    };
  }

  if (cmd === '/import') {
    if (!args) {
      return {
        text: 'Format: <code>/import &lt;url atau teks lowongan&gt;</code>',
        replyMarkup: JOB_MENU_KEYBOARD,
      };
    }
    const res = await importJobFromTelegram(profileId, args);
    return {
      text: [
        `<b>Lowongan Di-import!</b>`,
        `<a href="${APP_BASE_URL}/radar/jobs/${res.jobId}">${escapeTelegramHtml(res.title)}</a>`,
        `Match Score: <b>${res.matchScore}%</b> · Eligibility: <code>${escapeTelegramHtml(res.eligibilityStatus)}</code>`,
      ].join('\n'),
      replyMarkup: res.replyMarkup,
    };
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
      if (pct >= 100) {
        lines.push(`<b>Peringatan:</b> Pengeluaran <code>${escapeTelegramHtml(tx.category)}</code> sudah melewati 100% budget!`);
      } else if (pct >= 80) {
        lines.push(`<b>Perhatian:</b> Budget <code>${escapeTelegramHtml(tx.category)}</code> sudah terpakai ${pct}%.`);
      }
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

  // =========================================================================
  // FINANCE GOALS, RECURRING BILLS, DAILY TASKS, STRAVA
  // =========================================================================
  if (cmd === '/goals' || cmd === '/target') {
    const goals = await listFinanceGoals(profileId);
    if (goals.length === 0) {
      return {
        text: '<b>Target Tabungan</b>\nBelum ada target.\nBuat dengan: <code>/goal nikah 50jt</code>\nTambah tabungan: <code>/nabung nikah 2jt</code>',
        replyMarkup: FINANCE_MENU_KEYBOARD,
      };
    }
    const lines = ['<b>Target Tabungan</b>'];
    for (const g of goals) {
      const pct = Math.min(100, Math.round((Number(g.current_amount) / Number(g.target_amount)) * 100));
      lines.push(
        `• <b>${escapeTelegramHtml(g.name)}</b>: ${formatMoney(g.current_amount, g.currency)} / ${formatMoney(g.target_amount, g.currency)} (<b>${pct}%</b>)`
      );
    }
    lines.push('', 'Tambah progres: <code>/nabung &lt;nama&gt; &lt;nominal&gt;</code>');
    return { text: lines.join('\n'), replyMarkup: FINANCE_MENU_KEYBOARD };
  }

  if (cmd === '/goal') {
    const tokens = args.split(/\s+/).filter(Boolean);
    if (tokens.length < 2) {
      return {
        text: 'Format: <code>/goal &lt;nama&gt; &lt;target&gt;</code>\nContoh: <code>/goal nikah 50jt</code>',
        replyMarkup: FINANCE_MENU_KEYBOARD,
      };
    }
    const parsedAmt = parseMoneyAmount(tokens[1]);
    if (!parsedAmt) {
      return { text: 'Nominal target tidak valid.', replyMarkup: FINANCE_MENU_KEYBOARD };
    }
    const saved = await upsertFinanceGoal({
      profileId,
      name: tokens[0],
      targetAmount: parsedAmt.amount,
      currency: parsedAmt.currency,
      deadline: tokens[2] || null,
    });
    return {
      text: `Target <b>${escapeTelegramHtml(saved.name)}</b> diset ke <b>${formatMoney(saved.target_amount, saved.currency)}</b>.`,
      replyMarkup: FINANCE_MENU_KEYBOARD,
    };
  }

  if (cmd === '/nabung') {
    const tokens = args.split(/\s+/).filter(Boolean);
    if (tokens.length < 2) {
      return {
        text: 'Format: <code>/nabung &lt;nama_target&gt; &lt;nominal&gt;</code>\nContoh: <code>/nabung nikah 2jt</code>',
        replyMarkup: FINANCE_MENU_KEYBOARD,
      };
    }
    const parsedAmt = parseMoneyAmount(tokens[1]);
    if (!parsedAmt) {
      return { text: 'Nominal tidak valid.', replyMarkup: FINANCE_MENU_KEYBOARD };
    }
    const updated = await addFinanceGoalProgress(profileId, tokens[0], parsedAmt.amount);
    if (!updated) {
      return {
        text: `Target <code>${escapeTelegramHtml(tokens[0])}</code> tidak ditemukan. Cek daftar di <code>/goals</code>.`,
        replyMarkup: FINANCE_MENU_KEYBOARD,
      };
    }
    const pct = Math.min(100, Math.round((Number(updated.current_amount) / Number(updated.target_amount)) * 100));
    return {
      text: `Tabungan <b>${escapeTelegramHtml(updated.name)}</b> bertambah <b>+${formatMoney(parsedAmt.amount, updated.currency)}</b>!\nTotal: ${formatMoney(updated.current_amount, updated.currency)} / ${formatMoney(updated.target_amount, updated.currency)} (<b>${pct}%</b>)`,
      replyMarkup: FINANCE_MENU_KEYBOARD,
    };
  }

  if (cmd === '/bills' || cmd === '/tagihan') {
    const bills = await listFinanceBills(profileId);
    if (bills.length === 0) {
      return {
        text: '<b>Tagihan Rutin Bulanan</b>\nBelum ada tagihan terdaftar.\nTambah dengan: <code>/bill internet 350k 15</code> (nama nominal tanggal_jatuh_tempo)',
        replyMarkup: FINANCE_MENU_KEYBOARD,
      };
    }
    const { ym } = getJakartaDateParts();
    const lines = [`<b>Tagihan Rutin (${ym})</b>`];
    const buttons: Array<{ text: string; callback_data: string }> = [];
    for (const b of bills) {
      const paid = b.last_paid_ym === ym;
      lines.push(
        `• [${paid ? 'Lunas' : `Tgl ${b.due_day}`}] <b>${escapeTelegramHtml(b.name)}</b> — ${formatMoney(b.amount, b.currency)}`
      );
      if (!paid && buttons.length < 3) {
        buttons.push({ text: `Bayar ${b.name}`, callback_data: `bill_pay:${b.id}` });
      }
    }
    return {
      text: lines.join('\n'),
      replyMarkup: buttons.length > 0 ? { inline_keyboard: [buttons] } : FINANCE_MENU_KEYBOARD,
    };
  }

  if (cmd === '/bill') {
    const tokens = args.split(/\s+/).filter(Boolean);
    if (tokens.length < 3) {
      return {
        text: 'Format: <code>/bill &lt;nama&gt; &lt;nominal&gt; &lt;tgl_1_31&gt;</code>\nContoh: <code>/bill internet 350k 15</code>',
        replyMarkup: FINANCE_MENU_KEYBOARD,
      };
    }
    const parsedAmt = parseMoneyAmount(tokens[1]);
    const dueDay = Number(tokens[2]);
    if (!parsedAmt || !Number.isInteger(dueDay) || dueDay < 1 || dueDay > 31) {
      return {
        text: 'Nominal atau tanggal jatuh tempo (1-31) tidak valid.',
        replyMarkup: FINANCE_MENU_KEYBOARD,
      };
    }
    const saved = await upsertFinanceBill({
      profileId,
      name: tokens[0],
      amount: parsedAmt.amount,
      dueDay,
      currency: parsedAmt.currency,
    });
    return {
      text: `Tagihan bulanan <b>${escapeTelegramHtml(saved.name)}</b> (${formatMoney(saved.amount, saved.currency)}) dicatat jatuh tempo tiap tanggal <b>${saved.due_day}</b>.`,
      replyMarkup: FINANCE_MENU_KEYBOARD,
    };
  }

  if (cmd === '/routine' || cmd === '/checklist') {
    const dateArg = /^\d{4}-\d{2}-\d{2}$/.test(args) ? args : undefined;
    const data = await getRoutineDashboardData(profileId, dateArg);
    const formatted = formatRoutineTelegramMessage(data);
    return {
      text: formatted.text,
      replyMarkup: formatted.replyMarkup,
    };
  }

  if (cmd === '/streak') {
    const data = await getRoutineDashboardData(profileId);
    return {
      text: [
        `<b>2027 Routine Challenge — Streak Report</b>`,
        `Hari ke-<b>${data.dayOfYear}</b> dari ${data.totalDaysInYear}`,
        `Current Streak (&ge;70%): <b>${data.currentStreak} hari</b>`,
        `Best Streak: <b>${data.bestStreak} hari</b>`,
        `Hari Konsisten 2027: <b>${data.consistentDaysInYear} hari</b>`,
        `Hari ini: <b>${data.completedCount}/${data.totalActiveCount} (${data.completionPct}%)</b>`,
        '',
        'Ketik /routine untuk langsung centang checklist hari ini.',
      ].join('\n'),
      replyMarkup: MAIN_HOME_KEYBOARD,
    };
  }

  if (cmd === '/addhabit') {
    if (!args) {
      return {
        text: 'Format: <code>/addhabit &lt;nama kebiasaan&gt;</code>\nContoh: <code>/addhabit Baca Al-Quran 1 halaman</code>',
        replyMarkup: MAIN_HOME_KEYBOARD,
      };
    }
    const habit = await addRoutineHabit(profileId, { title: args, category: 'health' });
    return {
      text: `Habit baru ditambahkan ke Routine 2027: <b>${escapeTelegramHtml(habit.title)}</b>\nKetik /routine untuk langsung centang.`,
      replyMarkup: MAIN_HOME_KEYBOARD,
    };
  }

  if (cmd === '/todo') {
    if (args) {
      await addDailyTask(profileId, args);
    }
    const tasks = await listTodayTasks(profileId);
    const formatted = formatDailyTasksMessage(tasks);
    return {
      text: formatted.text,
      replyMarkup: formatted.replyMarkup || MAIN_HOME_KEYBOARD,
    };
  }

  if (cmd === '/done') {
    if (!args) {
      return { text: 'Format: <code>/done &lt;nomor&gt;</code>', replyMarkup: MAIN_HOME_KEYBOARD };
    }
    const updated = await toggleDailyTask(profileId, args);
    if (!updated) {
      return { text: 'Tugas tidak ditemukan hari ini.', replyMarkup: MAIN_HOME_KEYBOARD };
    }
    const tasks = await listTodayTasks(profileId);
    const formatted = formatDailyTasksMessage(tasks);
    return {
      text: formatted.text,
      replyMarkup: formatted.replyMarkup || MAIN_HOME_KEYBOARD,
    };
  }

  if (cmd === '/strava') {
    const html = await getStravaSummaryHtml();
    return { text: html, replyMarkup: MAIN_HOME_KEYBOARD };
  }

  if (cmd === '/rate' || cmd === '/kurs') {
    const html = await calculateFreelanceRateHtml(args);
    return { text: html, replyMarkup: FINANCE_MENU_KEYBOARD };
  }

  if (cmd === '/rekapmalam' || cmd === '/evening') {
    const html = await buildEveningWrapUp(profileId);
    return { text: html, replyMarkup: MAIN_HOME_KEYBOARD };
  }

  if (cmd === '/invoice') {
    const inv = generateQuickInvoice(args);
    return { text: inv.text, replyMarkup: inv.replyMarkup || FINANCE_MENU_KEYBOARD };
  }

  return {
    text: `Perintah <code>${escapeTelegramHtml(cmd)}</code> tidak dikenal.\n\n${buildTelegramHelpText()}`,
    replyMarkup: MAIN_HOME_KEYBOARD,
  };
}
