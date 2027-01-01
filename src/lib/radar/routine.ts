import crypto from 'node:crypto';
import { Redis } from '@upstash/redis';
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

function getRoutineRedis(): Redis {
  const url =
    process.env.UPSTASH_REDIS_REST_URL?.trim() ||
    process.env.KV_REST_API_URL?.trim();
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim() ||
    process.env.KV_REST_API_TOKEN?.trim();

  if (!url || !token) {
    throw new Error(
      'Vercel Upstash Redis is not configured yet (missing UPSTASH_REDIS_REST_URL / KV_REST_API_URL).'
    );
  }
  return new Redis({ url, token });
}

function habitsKey(profileId: string): string {
  return `routine:v1:${profileId}:habits`;
}

function dayLogsKey(profileId: string, dateStr: string): string {
  return `routine:v1:${profileId}:day:${dateStr}`;
}

function yearLogsKey(profileId: string, year: number): string {
  return `routine:v1:${profileId}:year:${year}`;
}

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

function stableHabitId(profileId: string, slug: string): string {
  const hex = crypto.createHash('sha1').update(`${profileId}:${slug}`).digest('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

export async function ensureDefaultRoutineHabits(profileId: string): Promise<RoutineHabit[]> {
  const redis = getRoutineRedis();
  const key = habitsKey(profileId);
  const existing = await redis.get<RoutineHabit[]>(key);

  if (Array.isArray(existing) && existing.length > 0) {
    return existing.sort((a, b) => a.sort_order - b.sort_order);
  }

  const seeded: RoutineHabit[] = DEFAULT_2027_HABITS.map((h) => ({
    id: stableHabitId(profileId, h.slug),
    profile_id: profileId,
    slug: h.slug,
    title: h.title,
    category: h.category,
    target_label: h.target_label,
    sort_order: h.sort_order,
    is_active: true,
  }));

  await redis.set(key, seeded);
  return seeded;
}

export async function getRoutineDashboardData(
  profileId: string,
  requestedDate?: string,
  year = 2027
): Promise<RoutineDashboardData> {
  const redis = getRoutineRedis();
  const todayDate = getJakartaDateParts().ymd;
  const selectedDate =
    requestedDate && /^\d{4}-\d{2}-\d{2}$/.test(requestedDate) ? requestedDate : todayDate;

  const allHabits = await ensureDefaultRoutineHabits(profileId);
  const activeHabits = allHabits.filter((h) => h.is_active);
  const activeIds = new Set(activeHabits.map((h) => h.id));

  // Year hash stores keys "<date>:<habitId>" -> 1
  const yearMap = (await redis.hgetall<Record<string, number>>(yearLogsKey(profileId, year))) || {};

  const selectedDateDoneSet = new Set<string>();
  const habitYearCounts = new Map<string, number>();
  const dateDoneCounts = new Map<string, number>();

  for (const [entryKey, val] of Object.entries(yearMap)) {
    if (!val) continue;
    const sep = entryKey.indexOf(':');
    if (sep <= 0) continue;
    const logDate = entryKey.slice(0, sep);
    const habitId = entryKey.slice(sep + 1);
    if (!activeIds.has(habitId)) continue;

    if (logDate === selectedDate) {
      selectedDateDoneSet.add(habitId);
    }
    habitYearCounts.set(habitId, (habitYearCounts.get(habitId) ?? 0) + 1);
    dateDoneCounts.set(logDate, (dateDoneCounts.get(logDate) ?? 0) + 1);
  }

  // Also ensure day set is synced if year != 2027 or selectedDate is outside `year`
  if (!selectedDate.startsWith(`${year}-`)) {
    const dayMembers = await redis.smembers(dayLogsKey(profileId, selectedDate));
    for (const id of dayMembers) {
      if (activeIds.has(id)) selectedDateDoneSet.add(id);
    }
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
  const redis = getRoutineRedis();
  const dateStr =
    logDate && /^\d{4}-\d{2}-\d{2}$/.test(logDate) ? logDate : getJakartaDateParts().ymd;
  const year = Number(dateStr.slice(0, 4)) || 2027;
  const dKey = dayLogsKey(profileId, dateStr);
  const yKey = yearLogsKey(profileId, year);
  const field = `${dateStr}:${habitId}`;

  const currentlyDone = Boolean(await redis.sismember(dKey, habitId));
  const nextDone = typeof forceState === 'boolean' ? forceState : !currentlyDone;

  if (nextDone) {
    await Promise.all([
      redis.sadd(dKey, habitId),
      redis.hset(yKey, { [field]: 1 }),
    ]);
  } else {
    await Promise.all([
      redis.srem(dKey, habitId),
      redis.hdel(yKey, field),
    ]);
  }

  return { habitId, logDate: dateStr, isDone: nextDone };
}

export async function addRoutineHabit(
  profileId: string,
  input: { title: string; category?: RoutineCategory; target_label?: string }
): Promise<RoutineHabit> {
  const redis = getRoutineRedis();
  const habits = await ensureDefaultRoutineHabits(profileId);
  const slug = slugifyHabit(input.title);
  const existingIdx = habits.findIndex((h) => h.slug === slug);
  const maxOrder = habits.reduce((acc, h) => Math.max(acc, h.sort_order), 100);

  let saved: RoutineHabit;
  if (existingIdx >= 0) {
    saved = {
      ...habits[existingIdx],
      title: input.title.trim(),
      category: input.category || habits[existingIdx].category,
      target_label: (input.target_label ?? habits[existingIdx].target_label).trim(),
      is_active: true,
    };
    habits[existingIdx] = saved;
  } else {
    saved = {
      id: stableHabitId(profileId, slug),
      profile_id: profileId,
      slug,
      title: input.title.trim(),
      category: input.category || 'health',
      target_label: (input.target_label || '').trim(),
      sort_order: maxOrder + 10,
      is_active: true,
    };
    habits.push(saved);
  }

  await redis.set(habitsKey(profileId), habits);
  return saved;
}

export async function archiveRoutineHabit(profileId: string, habitId: string): Promise<void> {
  const redis = getRoutineRedis();
  const habits = await ensureDefaultRoutineHabits(profileId);
  const updated = habits.map((h) => (h.id === habitId ? { ...h, is_active: false } : h));
  await redis.set(habitsKey(profileId), updated);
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
