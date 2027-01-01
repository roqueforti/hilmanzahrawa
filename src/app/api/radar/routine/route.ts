import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireRadarApiAuth } from '@/lib/radar/auth';
import { ensureAndLoadRadarProfile } from '@/lib/radar/profile';
import {
  addRoutineHabit,
  archiveRoutineHabit,
  getRoutineDashboardData,
  toggleRoutineLog,
} from '@/lib/radar/routine';

const toggleSchema = z.object({
  action: z.literal('toggle'),
  habit_id: z.string().uuid(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  is_done: z.boolean().optional(),
});

const addHabitSchema = z.object({
  action: z.literal('add_habit'),
  title: z.string().min(1).max(80),
  category: z.enum(['worship', 'fitness', 'health', 'growth', 'mindfulness']).default('health'),
  target_label: z.string().max(60).optional(),
});

const deleteHabitSchema = z.object({
  action: z.literal('delete_habit'),
  habit_id: z.string().uuid(),
});

export async function GET(request: Request) {
  const auth = await requireRadarApiAuth();
  if (!auth.ok) return auth.response;

  const profile = await ensureAndLoadRadarProfile(auth.user);
  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date') || undefined;
  const yearParam = Number(searchParams.get('year') || '2027');
  const year = Number.isFinite(yearParam) && yearParam >= 2024 && yearParam <= 2035 ? yearParam : 2027;

  const data = await getRoutineDashboardData(profile.id, date, year);
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const auth = await requireRadarApiAuth();
  if (!auth.ok) return auth.response;

  const profile = await ensureAndLoadRadarProfile(auth.user);
  const body = await request.json().catch(() => ({}));

  if (body?.action === 'toggle') {
    const parsed = toggleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid toggle payload' }, { status: 400 });
    }
    const result = await toggleRoutineLog(
      profile.id,
      parsed.data.habit_id,
      parsed.data.date,
      parsed.data.is_done
    );
    return NextResponse.json({ ok: true, result });
  }

  if (body?.action === 'add_habit') {
    const parsed = addHabitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid habit payload' }, { status: 400 });
    }
    const habit = await addRoutineHabit(profile.id, parsed.data);
    return NextResponse.json({ ok: true, habit });
  }

  if (body?.action === 'delete_habit') {
    const parsed = deleteHabitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid delete payload' }, { status: 400 });
    }
    await archiveRoutineHabit(profile.id, parsed.data.habit_id);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: 'Unsupported action' }, { status: 400 });
}
