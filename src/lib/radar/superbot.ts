import crypto from 'node:crypto';
import { getRadarAdminClient } from './auth';
import { generateApplicationAssistance } from './assistant';
import { normalizeTextToken } from './connectors/types';
import { evaluateLocationEligibility } from './eligibility';
import { formatMoney, getJakartaDateParts, markFinanceBillPaid } from './finance';
import { computeProfileFingerprint, loadRadarProfileById } from './profile';
import { evaluateJobWithAI } from './scoring';
import { buildJobAlertInlineKeyboard, escapeTelegramHtml } from './telegram';
import type { JobWithMatch } from './types';

const APP_BASE_URL = (process.env.APP_URL || 'https://hilmanzahrawa.vercel.app').replace(/\/+$/, '');

// ============================================================================
// 1. QUICK IMPORT JOB FROM TELEGRAM (UPWORK / LINKEDIN / DIRECT)
// ============================================================================
export function parseQuickJobImport(raw: string): {
  title: string;
  companyName: string;
  sourceSlug: 'upwork' | 'linkedin' | 'remote-ok';
  sourceUrl: string;
  description: string;
} {
  const cleaned = raw.trim();
  const urlMatch = cleaned.match(/https?:\/\/[^\s|]+/i);
  const sourceUrl = urlMatch ? urlMatch[0] : 'https://www.upwork.com/';

  let sourceSlug: 'upwork' | 'linkedin' | 'remote-ok' = 'upwork';
  if (/linkedin\.com/i.test(sourceUrl) || /\blinkedin\b/i.test(cleaned)) {
    sourceSlug = 'linkedin';
  }

  const pipeParts = cleaned.split('|').map((s) => s.trim()).filter(Boolean);
  if (pipeParts.length >= 2) {
    const withoutUrl = pipeParts.filter((p) => !/^https?:\/\//i.test(p));
    return {
      title: (withoutUrl[0] || 'Imported Remote Role').slice(0, 140),
      companyName: (withoutUrl[1] || (sourceSlug === 'upwork' ? 'Upwork Client' : 'Confidential Client')).slice(0, 100),
      sourceSlug,
      sourceUrl,
      description: withoutUrl.slice(2).join(' — ') || cleaned,
    };
  }

  const firstLine = cleaned.replace(sourceUrl, '').trim().split(/\r?\n/)[0] || '';
  const title = firstLine ? firstLine.slice(0, 120) : 'Imported Remote Opportunity';
  return {
    title,
    companyName: sourceSlug === 'upwork' ? 'Upwork Client' : 'LinkedIn Employer',
    sourceSlug,
    sourceUrl,
    description: cleaned,
  };
}

export async function importJobFromTelegram(profileId: string, rawInput: string): Promise<{
  jobId: string;
  title: string;
  matchScore: number;
  eligibilityStatus: string;
  replyMarkup: Record<string, unknown>;
}> {
  const admin = getRadarAdminClient();
  const parsed = parseQuickJobImport(rawInput);
  const profile = await loadRadarProfileById(profileId);

  const { data: source } = await admin
    .from('job_sources')
    .select('id, slug')
    .eq('slug', parsed.sourceSlug)
    .maybeSingle();

  let sourceId = source?.id;
  if (!sourceId) {
    const { data: fallbackSource } = await admin
      .from('job_sources')
      .select('id')
      .limit(1)
      .single();
    sourceId = fallbackSource?.id;
  }

  const externalId = `tg_${crypto.createHash('sha1').update(parsed.sourceUrl + parsed.title).digest('hex').slice(0, 16)}`;
  const eligibility = evaluateLocationEligibility({
    work_arrangement: 'remote',
    location_text: 'Remote',
    description: parsed.description,
  });

  const { data: jobRow, error } = await admin
    .from('jobs')
    .upsert(
      {
        source_id: sourceId,
        external_id: externalId,
        title: parsed.title,
        normalized_title: normalizeTextToken(parsed.title),
        company_name: parsed.companyName,
        normalized_company: normalizeTextToken(parsed.companyName),
        source_url: parsed.sourceUrl,
        canonical_url: parsed.sourceUrl,
        description: parsed.description,
        employment_type: parsed.sourceSlug === 'upwork' ? 'freelance' : 'contract',
        work_arrangement: 'remote',
        location_text: 'Remote (Imported via Telegram)',
        eligible_countries: eligibility.status === 'ELIGIBLE' ? ['Worldwide'] : [],
        excluded_countries: [],
        location_restriction_status: eligibility.status,
        eligibility_reasons: eligibility.reasons,
        compensation_type: 'undisclosed',
        budget_disclosed: false,
        required_skills: [],
        preferred_skills: [],
        freshness_status: 'NEW',
        job_status: 'ACTIVE',
      },
      { onConflict: 'source_id,external_id' }
    )
    .select('id')
    .single();

  if (error || !jobRow) {
    throw new Error(`Import failed: ${error?.message || 'unknown'}`);
  }

  const { analysis, providerUsed } = await evaluateJobWithAI({
    job: {
      title: parsed.title,
      company_name: parsed.companyName,
      description: parsed.description,
      employment_type: parsed.sourceSlug === 'upwork' ? 'freelance' : 'contract',
      experience_level: 'unspecified',
      required_skills: [],
      preferred_skills: [],
    },
    eligibility,
    profile,
  });

  await admin.from('job_matches').upsert(
    {
      job_id: jobRow.id,
      profile_id: profile.id,
      profile_fingerprint: computeProfileFingerprint(profile),
      analysis_status: 'COMPLETED',
      match_score: analysis.match_score,
      match_category: analysis.match_category,
      technical_match: analysis.technical_match,
      experience_match: analysis.experience_match,
      responsibility_match: analysis.responsibility_match,
      seniority_match: analysis.seniority_match,
      location_eligibility: analysis.location_eligibility,
      employment_type_match: analysis.employment_type_match,
      matching_skills: analysis.matching_skills,
      missing_skills: analysis.missing_skills,
      matching_experience: analysis.matching_experience,
      relevant_projects: analysis.relevant_projects,
      potential_concerns: analysis.potential_concerns,
      recommendation: analysis.recommendation,
      reasoning_summary: analysis.reasoning_summary,
      ai_provider_used: providerUsed,
      analyzed_at: new Date().toISOString(),
    },
    { onConflict: 'job_id,profile_id' }
  );

  return {
    jobId: jobRow.id,
    title: parsed.title,
    matchScore: analysis.match_score,
    eligibilityStatus: eligibility.status,
    replyMarkup: buildJobAlertInlineKeyboard(jobRow.id),
  };
}

// ============================================================================
// 2. DAILY 3 PRIORITIES CHECKLIST
// ============================================================================
export interface DailyTask {
  id: string;
  title: string;
  is_done: boolean;
  task_date: string;
}

export async function listTodayTasks(profileId: string): Promise<DailyTask[]> {
  const admin = getRadarAdminClient();
  const { ymd } = getJakartaDateParts();
  const { data } = await admin
    .from('daily_tasks')
    .select('id, title, is_done, task_date')
    .eq('profile_id', profileId)
    .eq('task_date', ymd)
    .order('created_at', { ascending: true });
  return (data || []) as DailyTask[];
}

export async function addDailyTask(profileId: string, title: string): Promise<DailyTask> {
  const admin = getRadarAdminClient();
  const { ymd } = getJakartaDateParts();
  const { data, error } = await admin
    .from('daily_tasks')
    .insert({
      profile_id: profileId,
      task_date: ymd,
      title: title.trim().slice(0, 140),
      is_done: false,
    })
    .select('id, title, is_done, task_date')
    .single();
  if (error || !data) {
    throw new Error(`Failed to add task: ${error?.message || 'unknown'}`);
  }
  return data as DailyTask;
}

export async function toggleDailyTask(
  profileId: string,
  idOrIndex: string
): Promise<DailyTask | null> {
  const admin = getRadarAdminClient();
  const tasks = await listTodayTasks(profileId);
  let target: DailyTask | undefined;

  const num = Number(idOrIndex);
  if (Number.isInteger(num) && num >= 1 && num <= tasks.length) {
    target = tasks[num - 1];
  } else {
    target = tasks.find((t) => t.id === idOrIndex || t.id.startsWith(idOrIndex));
  }
  if (!target) return null;

  const { data } = await admin
    .from('daily_tasks')
    .update({ is_done: !target.is_done })
    .eq('id', target.id)
    .eq('profile_id', profileId)
    .select('id, title, is_done, task_date')
    .single();
  return (data as DailyTask) || null;
}

export function formatDailyTasksMessage(tasks: DailyTask[]): {
  text: string;
  replyMarkup?: Record<string, unknown>;
} {
  if (tasks.length === 0) {
    return {
      text: '<b>Daily Priorities (Today)</b>\nBelum ada target hari ini.\nTambah dengan: <code>/todo Kirim 2 proposal Next.js</code>',
    };
  }
  const doneCount = tasks.filter((t) => t.is_done).length;
  const lines = [`<b>Daily Priorities</b> (${doneCount}/${tasks.length} done)`];
  const buttons: Array<{ text: string; callback_data: string }> = [];

  tasks.forEach((t, idx) => {
    lines.push(`${idx + 1}. [${t.is_done ? 'x' : ' '}] ${escapeTelegramHtml(t.title)}`);
    buttons.push({
      text: `${t.is_done ? 'Undo' : 'Done'} #${idx + 1}`,
      callback_data: `task_toggle:${t.id}`,
    });
  });

  return {
    text: lines.join('\n'),
    replyMarkup: { inline_keyboard: [buttons.slice(0, 4)] },
  };
}

// ============================================================================
// 3. STRAVA WEEKLY SUMMARY (Uses existing STRAVA_* Vercel env vars)
// ============================================================================
export async function getStravaSummaryHtml(): Promise<string> {
  const clientId = process.env.STRAVA_CLIENT_ID?.trim();
  const clientSecret = process.env.STRAVA_CLIENT_SECRET?.trim();
  const refreshToken = process.env.STRAVA_REFRESH_TOKEN?.trim();

  if (!clientId || !clientSecret || !refreshToken) {
    return 'Strava env vars (`STRAVA_CLIENT_ID`, `STRAVA_CLIENT_SECRET`, `STRAVA_REFRESH_TOKEN`) belum lengkap.';
  }

  try {
    const tokenRes = await fetch('https://www.strava.com/oauth/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: refreshToken,
        grant_type: 'refresh_token',
      }),
    });
    if (!tokenRes.ok) {
      return `Strava auth gagal (${tokenRes.status}).`;
    }
    const tokenJson = (await tokenRes.json()) as { access_token?: string };
    if (!tokenJson.access_token) return 'Token Strava tidak valid.';

    const actRes = await fetch('https://www.strava.com/api/v3/athlete/activities?per_page=5', {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` },
    });
    if (!actRes.ok) return `Gagal mengambil aktivitas Strava (${actRes.status}).`;

    const activities = (await actRes.json()) as Array<{
      name: string;
      sport_type: string;
      distance: number;
      moving_time: number;
      start_date_local: string;
    }>;

    if (!activities.length) {
      return '<b>Strava Activity</b>\nBelum ada aktivitas tercatat.';
    }

    const lines = ['<b>Strava Recent Activities</b>'];
    for (const a of activities.slice(0, 5)) {
      const km = (a.distance / 1000).toFixed(1);
      const mins = Math.round(a.moving_time / 60);
      const dateStr = a.start_date_local?.slice(0, 10) || '';
      lines.push(
        `• <b>${escapeTelegramHtml(a.name)}</b> (${escapeTelegramHtml(a.sport_type)}) — ${km} km · ${mins} min <i>(${dateStr})</i>`
      );
    }
    return lines.join('\n');
  } catch (err) {
    return `Strava error: ${err instanceof Error ? err.message : 'unknown'}`;
  }
}

// ============================================================================
// 4. INLINE BUTTON CALLBACK ROUTER
// ============================================================================
export async function handleTelegramCallback(
  profileId: string,
  callbackData: string
): Promise<{
  toast: string;
  messageText?: string;
  replyMarkup?: Record<string, unknown>;
}> {
  const [action, targetId] = callbackData.split(':');
  if (!action || !targetId) {
    return { toast: 'Invalid action' };
  }

  const admin = getRadarAdminClient();

  if (action === 'job_save') {
    await admin.from('saved_jobs').upsert(
      { profile_id: profileId, job_id: targetId, priority: 'HIGH', is_interested: true },
      { onConflict: 'profile_id,job_id' }
    );
    return {
      toast: 'Job saved!',
      messageText: `Saved job (<a href="${APP_BASE_URL}/radar/jobs/${targetId}">Open detail</a>).`,
    };
  }

  if (action === 'job_skip') {
    await admin.from('jobs').update({ job_status: 'DISMISSED' }).eq('id', targetId);
    return { toast: 'Job dismissed' };
  }

  if (action === 'job_prop') {
    const [{ data: jobRow }, profile] = await Promise.all([
      admin.from('jobs').select('*, job_sources(*), job_matches(*)').eq('id', targetId).maybeSingle(),
      loadRadarProfileById(profileId),
    ]);
    if (!jobRow) return { toast: 'Job not found' };

    const draft = await generateApplicationAssistance({
      job: jobRow as unknown as JobWithMatch,
      profile,
      task: 'proposal',
    });

    return {
      toast: 'Proposal ready!',
      messageText: [
        `<b>Proposal Draft — ${escapeTelegramHtml(jobRow.title)}</b>`,
        `<i>Provider: ${escapeTelegramHtml(draft.provider_used)}</i>`,
        '',
        `<pre>${escapeTelegramHtml(draft.content.slice(0, 3200))}</pre>`,
        `<a href="${APP_BASE_URL}/radar/jobs/${targetId}">Edit &amp; Track in Radar</a>`,
      ].join('\n'),
    };
  }

  if (action === 'bill_pay') {
    const paid = await markFinanceBillPaid(profileId, targetId);
    if (!paid) return { toast: 'Bill not found' };
    return {
      toast: `${paid.bill.name} marked paid!`,
      messageText: `Tagihan <b>${escapeTelegramHtml(paid.bill.name)}</b> ditandai lunas dan dicatat <b>-${formatMoney(paid.transaction.amount, paid.transaction.currency)}</b>.`,
    };
  }

  if (action === 'task_toggle') {
    const updated = await toggleDailyTask(profileId, targetId);
    if (!updated) return { toast: 'Task not found' };
    const tasks = await listTodayTasks(profileId);
    const formatted = formatDailyTasksMessage(tasks);
    return {
      toast: updated.is_done ? 'Marked done!' : 'Marked pending',
      messageText: formatted.text,
      replyMarkup: formatted.replyMarkup,
    };
  }

  return { toast: 'Unsupported callback' };
}
