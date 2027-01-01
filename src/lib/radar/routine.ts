import { getRadarAdminClient } from './auth';
import { getJakartaDateParts } from './finance';

export type RoutineCategory = 'worship' | 'fitness' | 'health' | 'growth' | 'mindfulness';

export interface RoutineHabit {
  id: string;
  profile_id: string;
  slug: string;
  title: string;
  category: RoutineCategory;
  target_label: string;
  sort_order: number;
  is_active: boolean;
}

export interface RoutineHabitWithStatus extends RoutineHabit {
  doneOnDate: boolean;
  yearCompletedDays: number;
}

export interface RoutineDaySummary {
  date: string;
  done: number;
  total: number;
  pct: number;
}

export interface RoutineDashboardData {
  year: number;
  selectedDate: string;
  todayDate: string;
  dayOfYear: number;
  totalDaysInYear: number;
  habits: RoutineHabitWithStatus[];
  completedCount: number;
  totalActiveCount: number;
  completionPct: number;
  prayerDoneCount: number;
  prayerTotalCount: number;
  currentStreak: number;
  bestStreak: number;
  consistentDaysInYear: number;
  heatmap: RoutineDaySummary[];
}

export const DEFAULT_2027_HABITS: Array<{
  slug: string;
  title: string;
  category: RoutineCategory;
  target_label: string;
  sort_order: number;
}> = [
  { slug: 'sholat-subuh', title: 'Sholat Subuh', category: 'worship', target_label: 'Tepat waktu', sort_order: 10 },
  { slug: 'sholat-dzuhur', title: 'Sholat Dzuhur', category: 'worship', target_label: 'Tepat waktu', sort_order: 20 },
  { slug: 'sholat-ashar', title: 'Sholat Ashar', category: 'worship', target_label: 'Tepat waktu', sort_order: 30 },
  { slug: 'sholat-maghrib', title: 'Sholat Maghrib', category: 'worship', target_label: 'Tepat waktu', sort_order: 40 },
  { slug: 'sholat-isya', title: 'Sholat Isya', category: 'worship', target_label: 'Tepat waktu', sort_order: 50 },
  { slug: 'olahraga', title: 'Olahraga / Workout', category: 'fitness', target_label: 'Min. 20-30 menit', sort_order: 60 },
  { slug: 'minum-cukup', title: 'Minum Air Cukup', category: 'health', target_label: '2.5L / 8 Gelas', sort_order: 70 },
  { slug: 'deep-work', title: 'Deep Work / Coding', category: 'growth', target_label: 'Min. 60 menit fokus', sort_order: 80 },
  { slug: 'baca-refleksi', title: 'Baca / Dzikir & Refleksi', category: 'mindfulness', target_label: '15 menit', sort_order: 90 },
  { slug: 'tidur-cukup', title: 'Tidur Cukup (< 23:00)', category: 'health', target_label: '7-8 jam', sort_order: 100 },
];

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getAllDatesInYear(year: number): string[] {
  const dates: string[] = [];
  const cursor = new Date(Date.UTC(year, 0, 1));
  while (cursor.getUTCFullYear() === year) {
    dates.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return dates;
}

export function getDayOfYearFromDateStr(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return 1;
  const start = Date.UTC(y, 0, 1);
  const current = Date.UTC(y, m - 1, d);
  return Math.max(1, Math.floor((current - start) / 86400000) + 1);
}

export function computeRoutineStreaks(
  dailyPctByDate: Map<string, number>,
  datesInOrder: string[],
  upToDate: string,
  thresholdPct = 70
): { currentStreak: number; bestStreak: number; consistentDays: number } {
  let bestStreak = 0;
  let running = 0;
  let consistentDays = 0;

  for (const d of datesInOrder) {
    const pct = dailyPctByDate.get(d) ?? 0;
    if (pct >= thresholdPct) {
      consistentDays += 1;
      running += 1;
      if (running > bestStreak) bestStreak = running;
    } else if (d <= upToDate) {
      running = 0;
    }
  }

  let currentStreak = 0;
  const idx = datesInOrder.indexOf(upToDate);
  if (idx >= 0) {
    const startIdx = (dailyPctByDate.get(upToDate) ?? 0) >= thresholdPct ? idx : idx - 1;
    for (let i = startIdx; i >= 0; i--) {
      if ((dailyPctByDate.get(datesInOrder[i]) ?? 0) >= thresholdPct) {
        currentStreak += 1;
      } else {
        break;
      }
    }
  }

  return { currentStreak, bestStreak, consistentDays };
}

function slugifyHabit(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || `habit-${Date.now()}`
  );
}

export async function ensureDefaultRoutineHabits(profileId: string): Promise<RoutineHabit[]> {
  const admin = getRadarAdminClient();
  const { data: existing } = await admin
    .from('routine_habits')
    .select('*')
    .eq('profile_id', profileId)
    .order('sort_order', { ascending: true });

  if (existing && existing.length > 0) {
    return existing as RoutineHabit[];
  }

  const rows = DEFAULT_2027_HABITS.map((h) => ({
    profile_id: profileId,
    slug: h.slug,
    title: h.title,
    category: h.category,
    target_label: h.target_label,
    sort_order: h.sort_order,
    is_active: true,
  }));

  const { data: inserted } = await admin
    .from('routine_habits')
    .upsert(rows, { onConflict: 'profile_id,slug' })
    .select('*')
    .order('sort_order', { ascending: true });

  return (inserted || []) as RoutineHabit[];
}

export async function getRoutineDashboardData(
  profileId: string,
  requestedDate?: string,
  year = 2027
): Promise<RoutineDashboardData> {
  const admin = getRadarAdminClient();
  const todayDate = getJakartaDateParts().ymd;
  const selectedDate =
    requestedDate && /^\d{4}-\d{2}-\d{2}$/.test(requestedDate) ? requestedDate : todayDate;

  const allHabits = await ensureDefaultRoutineHabits(profileId);
  const activeHabits = allHabits.filter((h) => h.is_active);
  const activeIds = new Set(activeHabits.map((h) => h.id));

  const yearStart = `${year}-01-01`;
  const yearEnd = `${year}-12-31`;

  const { data: logs } = await admin
    .from('routine_logs')
    .select('habit_id, log_date, is_done')
    .eq('profile_id', profileId)
    .eq('is_done', true)
    .gte('log_date', yearStart)
    .lte('log_date', yearEnd);

  const selectedDateDoneSet = new Set<string>();
  const habitYearCounts = new Map<string, number>();
  const dateDoneCounts = new Map<string, number>();

  for (const row of logs || []) {
    if (!activeIds.has(row.habit_id)) continue;
    if (row.log_date === selectedDate) {
      selectedDateDoneSet.add(row.habit_id);
    }
    habitYearCounts.set(row.habit_id, (habitYearCounts.get(row.habit_id) ?? 0) + 1);
    dateDoneCounts.set(row.log_date, (dateDoneCounts.get(row.log_date) ?? 0) + 1);
  }

  const totalActiveCount = activeHabits.length;
  const allDates = getAllDatesInYear(year);
  const dailyPctMap = new Map<string, number>();

  const heatmap: RoutineDaySummary[] = allDates.map((date) => {
    const done = dateDoneCounts.get(date) ?? 0;
    const pct = totalActiveCount > 0 ? Math.min(100, Math.round((done / totalActiveCount) * 100)) : 0;
    if (done > 0) dailyPctMap.set(date, pct);
    return { date, done, total: totalActiveCount, pct };
  });

  const upToDate = todayDate.startsWith(`${year}-`) ? todayDate : `${year}-12-31`;
  const { currentStreak, bestStreak, consistentDays } = computeRoutineStreaks(
    dailyPctMap,
    allDates,
    upToDate,
    70
  );

  const habits: RoutineHabitWithStatus[] = activeHabits.map((h) => ({
    ...h,
    doneOnDate: selectedDateDoneSet.has(h.id),
    yearCompletedDays: habitYearCounts.get(h.id) ?? 0,
  }));

  const completedCount = habits.filter((h) => h.doneOnDate).length;
  const completionPct =
    totalActiveCount > 0 ? Math.round((completedCount / totalActiveCount) * 100) : 0;
  const prayers = habits.filter((h) => h.slug.startsWith('sholat-'));

  return {
    year,
    selectedDate,
    todayDate,
    dayOfYear: getDayOfYearFromDateStr(todayDate),
    totalDaysInYear: allDates.length,
    habits,
    completedCount,
    totalActiveCount,
    completionPct,
    prayerDoneCount: prayers.filter((p) => p.doneOnDate).length,
    prayerTotalCount: prayers.length,
    currentStreak,
    bestStreak,
    consistentDaysInYear: consistentDays,
    heatmap,
  };
}

export async function toggleRoutineLog(
  profileId: string,
  habitId: string,
  logDate?: string,
  forceState?: boolean
): Promise<{ habitId: string; logDate: string; isDone: boolean }> {
  const admin = getRadarAdminClient();
  const dateStr =
    logDate && /^\d{4}-\d{2}-\d{2}$/.test(logDate) ? logDate : getJakartaDateParts().ymd;

  const { data: existing } = await admin
    .from('routine_logs')
    .select('id, is_done')
    .eq('profile_id', profileId)
    .eq('habit_id', habitId)
    .eq('log_date', dateStr)
    .maybeSingle();

  const nextDone = typeof forceState === 'boolean' ? forceState : !(existing?.is_done ?? false);

  await admin.from('routine_logs').upsert(
    {
      profile_id: profileId,
      habit_id: habitId,
      log_date: dateStr,
      is_done: nextDone,
    },
    { onConflict: 'habit_id,log_date' }
  );

  return { habitId, logDate: dateStr, isDone: nextDone };
}

export async function addRoutineHabit(
  profileId: string,
  input: { title: string; category?: RoutineCategory; target_label?: string }
): Promise<RoutineHabit> {
  const admin = getRadarAdminClient();
  await ensureDefaultRoutineHabits(profileId);

  const { data: existing } = await admin
    .from('routine_habits')
    .select('sort_order')
    .eq('profile_id', profileId)
    .order('sort_order', { ascending: false })
    .limit(1)
    .maybeSingle();

  const nextOrder = (existing?.sort_order ?? 100) + 10;
  const slug = slugifyHabit(input.title);

  const { data, error } = await admin
    .from('routine_habits')
    .upsert(
      {
        profile_id: profileId,
        slug,
        title: input.title.trim(),
        category: input.category || 'health',
        target_label: (input.target_label || '').trim(),
        sort_order: nextOrder,
        is_active: true,
      },
      { onConflict: 'profile_id,slug' }
    )
    .select('*')
    .single();

  if (error || !data) {
    throw new Error(error?.message || 'Failed to save habit');
  }
  return data as RoutineHabit;
}

export async function archiveRoutineHabit(profileId: string, habitId: string): Promise<void> {
  const admin = getRadarAdminClient();
  await admin
    .from('routine_habits')
    .update({ is_active: false })
    .eq('id', habitId)
    .eq('profile_id', profileId);
}

export function formatRoutineTelegramMessage(
  data: RoutineDashboardData
): { text: string; replyMarkup: Record<string, unknown> } {
  const filledBlocks = Math.round((data.completionPct / 100) * 10);
  const bar = `${'#'.repeat(filledBlocks)}${'-'.repeat(Math.max(0, 10 - filledBlocks))}`;

  const lines = [
    `<b>2027 Daily Routine Challenge — Hari ke-${data.dayOfYear}/${data.totalDaysInYear}</b>`,
    `Tanggal: <code>${data.selectedDate}</code> | Streak: <b>${data.currentStreak} hari</b> (Best: ${data.bestStreak})`,
    `Progress: <b>${data.completedCount}/${data.totalActiveCount} (${data.completionPct}%)</b> [<code>${bar}</code>]`,
    `Sholat 5 Waktu: <b>${data.prayerDoneCount}/${data.prayerTotalCount}</b>`,
    '',
    '<i>Tap tombol di bawah untuk centang/batal langsung:</i>',
  ];

  const inlineKeyboard: Array<Array<{ text: string; callback_data: string }>> = [];
  for (let i = 0; i < data.habits.length; i += 2) {
    const row = data.habits.slice(i, i + 2).map((h) => ({
      text: `${h.doneOnDate ? '✅' : '⬜'} ${h.title}`,
      callback_data: `routine_toggle:${h.id}:${data.selectedDate}`,
    }));
    inlineKeyboard.push(row);
  }

  return {
    text: lines.join('\n'),
    replyMarkup: { inline_keyboard: inlineKeyboard },
  };
}
