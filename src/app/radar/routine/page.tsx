'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Droplets,
  Dumbbell,
  Flame,
  Moon,
  Plus,
  Sparkles,
  Trash2,
  BookOpen,
} from 'lucide-react';
import RadarShell from '@/components/radar/RadarShell';
import type {
  RoutineCategory,
  RoutineDashboardData,
  RoutineHabitWithStatus,
} from '@/lib/radar/routine';

const CATEGORY_META: Record<
  RoutineCategory,
  { label: string; badgeCls: string; icon: React.ComponentType<{ className?: string }> }
> = {
  worship: { label: 'Ibadah', badgeCls: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: Sparkles },
  fitness: { label: 'Olahraga', badgeCls: 'bg-amber-50 text-amber-700 border-amber-200', icon: Dumbbell },
  health: { label: 'Kesehatan', badgeCls: 'bg-sky-50 text-sky-700 border-sky-200', icon: Droplets },
  growth: { label: 'Skill & Kerja', badgeCls: 'bg-indigo-50 text-indigo-700 border-indigo-200', icon: BookOpen },
  mindfulness: { label: 'Mindfulness', badgeCls: 'bg-violet-50 text-violet-700 border-violet-200', icon: Moon },
};

function getHeatCellClass(pct: number): string {
  if (pct <= 0) return 'bg-slate-100';
  if (pct < 40) return 'bg-emerald-200';
  if (pct < 70) return 'bg-emerald-400';
  if (pct < 100) return 'bg-emerald-500';
  return 'bg-emerald-700';
}

export default function Routine2027Page() {
  const [data, setData] = useState<RoutineDashboardData | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<RoutineCategory>('health');
  const [newTarget, setNewTarget] = useState('');
  const [adding, setAdding] = useState(false);

  const loadData = useCallback(async (dateOverride?: string) => {
    setLoading(true);
    try {
      const q = dateOverride ? `?date=${encodeURIComponent(dateOverride)}` : '';
      const res = await fetch(`/api/radar/routine${q}`);
      if (res.ok) {
        const json = (await res.json()) as RoutineDashboardData;
        setData(json);
        if (!dateOverride) setSelectedDate(json.selectedDate);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleToggle(habit: RoutineHabitWithStatus) {
    if (!data) return;
    const nextDone = !habit.doneOnDate;
    setSavingId(habit.id);

    // Optimistic update
    const updatedHabits = data.habits.map((h) =>
      h.id === habit.id
        ? {
            ...h,
            doneOnDate: nextDone,
            yearCompletedDays: Math.max(0, h.yearCompletedDays + (nextDone ? 1 : -1)),
          }
        : h
    );
    const completedCount = updatedHabits.filter((h) => h.doneOnDate).length;
    const prayerDoneCount = updatedHabits.filter(
      (h) => h.slug.startsWith('sholat-') && h.doneOnDate
    ).length;

    setData({
      ...data,
      habits: updatedHabits,
      completedCount,
      completionPct:
        data.totalActiveCount > 0 ? Math.round((completedCount / data.totalActiveCount) * 100) : 0,
      prayerDoneCount,
    });

    try {
      await fetch('/api/radar/routine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'toggle',
          habit_id: habit.id,
          date: data.selectedDate,
          is_done: nextDone,
        }),
      });
      await loadData(data.selectedDate);
    } finally {
      setSavingId(null);
    }
  }

  async function handleAddHabit(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setAdding(true);
    try {
      const res = await fetch('/api/radar/routine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add_habit',
          title: newTitle.trim(),
          category: newCategory,
          target_label: newTarget.trim(),
        }),
      });
      if (res.ok) {
        setNewTitle('');
        setNewTarget('');
        await loadData(selectedDate || undefined);
      }
    } finally {
      setAdding(false);
    }
  }

  async function handleArchiveHabit(habitId: string) {
    await fetch('/api/radar/routine', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete_habit', habit_id: habitId }),
    });
    await loadData(selectedDate || undefined);
  }

  const worshipHabits = data?.habits.filter((h) => h.category === 'worship') ?? [];
  const dailyHabits = data?.habits.filter((h) => h.category !== 'worship') ?? [];

  return (
    <RadarShell
      title="2027 Daily Routine Challenge"
      subtitle="365 hari konsisten: Sholat 5 waktu, olahraga, hidrasi, fokus kerja, dan istirahat."
      actions={
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={selectedDate || data?.selectedDate || ''}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              loadData(e.target.value);
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700"
          />
        </div>
      }
    >
      {loading && !data ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Memuat checklist routine 2027...
        </div>
      ) : data ? (
        <div className="space-y-6">
          {/* Top Metrics */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Progress Tanggal Ini</p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-slate-900">
                  {data.completedCount}/{data.totalActiveCount}
                </span>
                <span className="text-xs font-semibold text-emerald-700">{data.completionPct}%</span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all"
                  style={{ width: `${data.completionPct}%` }}
                />
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Sholat 5 Waktu</p>
              <p className="mt-1 text-2xl font-bold text-emerald-700">
                {data.prayerDoneCount}/{data.prayerTotalCount}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {data.prayerDoneCount === data.prayerTotalCount && data.prayerTotalCount > 0
                  ? 'Lengkap hari ini'
                  : 'Lanjutkan tepat waktu'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Streak Konsisten (&ge;70%)</p>
              <div className="mt-1 flex items-center gap-1.5">
                <Flame className="h-5 w-5 text-amber-500" />
                <span className="text-2xl font-bold text-slate-900">{data.currentStreak} hari</span>
              </div>
              <p className="mt-1 text-xs text-slate-500">Rekor terbaik: {data.bestStreak} hari</p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Tantangan Tahun 2027</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                Hari ke-{data.dayOfYear}{' '}
                <span className="text-sm font-normal text-slate-400">/ {data.totalDaysInYear}</span>
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {data.consistentDaysInYear} hari konsisten tercapai
              </p>
            </div>
          </div>

          {/* Checklist Sections */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Ibadah / Sholat 5 Waktu */}
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">Sholat 5 Waktu</h2>
                  <p className="text-xs text-slate-500">Centang setiap waktu sholat selesai ditunaikan</p>
                </div>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  {data.prayerDoneCount}/{data.prayerTotalCount}
                </span>
              </div>

              <div className="space-y-2">
                {worshipHabits.map((habit) => (
                  <HabitRow
                    key={habit.id}
                    habit={habit}
                    totalDaysInYear={data.totalDaysInYear}
                    saving={savingId === habit.id}
                    onToggle={() => handleToggle(habit)}
                    onDelete={() => handleArchiveHabit(habit.id)}
                  />
                ))}
              </div>
            </div>

            {/* Kesehatan, Olahraga & Produktivitas */}
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Olahraga, Hidrasi &amp; Kebiasaan Inti
                  </h2>
                  <p className="text-xs text-slate-500">Fondasi fisik, fokus kerja, dan istirahat</p>
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  {dailyHabits.filter((h) => h.doneOnDate).length}/{dailyHabits.length}
                </span>
              </div>

              <div className="space-y-2">
                {dailyHabits.map((habit) => (
                  <HabitRow
                    key={habit.id}
                    habit={habit}
                    totalDaysInYear={data.totalDaysInYear}
                    saving={savingId === habit.id}
                    onToggle={() => handleToggle(habit)}
                    onDelete={() => handleArchiveHabit(habit.id)}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* 365-Day 2027 Heatmap */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Kalender Konsistensi {data.year} ({data.totalDaysInYear} Hari)
                </h2>
                <p className="text-xs text-slate-500">
                  Klik tanggal mana saja untuk melihat atau melengkapi checklist di hari tersebut
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                <span>0%</span>
                <span className="h-3 w-3 rounded-sm bg-slate-100" />
                <span className="h-3 w-3 rounded-sm bg-emerald-200" />
                <span className="h-3 w-3 rounded-sm bg-emerald-400" />
                <span className="h-3 w-3 rounded-sm bg-emerald-500" />
                <span className="h-3 w-3 rounded-sm bg-emerald-700" />
                <span>100%</span>
              </div>
            </div>

            <div className="overflow-x-auto pb-1">
              <div className="grid min-w-[680px] grid-flow-col grid-rows-7 gap-1">
                {data.heatmap.map((cell) => {
                  const isSelected = cell.date === data.selectedDate;
                  return (
                    <button
                      key={cell.date}
                      type="button"
                      title={`${cell.date}: ${cell.done}/${cell.total} (${cell.pct}%)`}
                      onClick={() => {
                        setSelectedDate(cell.date);
                        loadData(cell.date);
                      }}
                      className={`h-3 w-3 rounded-[3px] transition ${getHeatCellClass(cell.pct)} ${
                        isSelected ? 'ring-2 ring-slate-900 ring-offset-1' : 'hover:opacity-80'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Add Custom Habit */}
          <form
            onSubmit={handleAddHabit}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <h2 className="text-sm font-semibold text-slate-900">Tambah Kebiasaan Baru ke Routine 2027</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-4">
              <input
                type="text"
                placeholder="Contoh: Baca Al-Quran 1 halaman"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm sm:col-span-2"
                required
              />
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as RoutineCategory)}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="worship">Ibadah</option>
                <option value="fitness">Olahraga</option>
                <option value="health">Kesehatan</option>
                <option value="growth">Skill &amp; Kerja</option>
                <option value="mindfulness">Mindfulness</option>
              </select>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Target (opsional)"
                  value={newTarget}
                  onChange={(e) => setNewTarget(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  disabled={adding}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" />
                  Tambah
                </button>
              </div>
            </div>
          </form>
        </div>
      ) : null}
    </RadarShell>
  );
}

function HabitRow({
  habit,
  totalDaysInYear,
  saving,
  onToggle,
  onDelete,
}: {
  habit: RoutineHabitWithStatus;
  totalDaysInYear: number;
  saving: boolean;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const meta = CATEGORY_META[habit.category];
  const Icon = meta.icon;

  return (
    <div
      className={`flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 transition ${
        habit.doneOnDate
          ? 'border-emerald-200 bg-emerald-50/60'
          : 'border-slate-200 bg-white hover:bg-slate-50'
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        disabled={saving}
        className="flex min-w-0 flex-1 items-center gap-3 text-left"
      >
        {habit.doneOnDate ? (
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
        ) : (
          <Circle className="h-5 w-5 shrink-0 text-slate-300" />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`text-sm font-medium ${
                habit.doneOnDate ? 'text-emerald-950 line-through decoration-emerald-400' : 'text-slate-900'
              }`}
            >
              {habit.title}
            </span>
            {habit.target_label && (
              <span className="text-xs text-slate-500">· {habit.target_label}</span>
            )}
          </div>
        </div>
      </button>

      <div className="flex shrink-0 items-center gap-2">
        <span
          className={`hidden items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium sm:inline-flex ${meta.badgeCls}`}
        >
          <Icon className="h-3 w-3" />
          {habit.yearCompletedDays}/{totalDaysInYear}h
        </span>
        {!habit.slug.startsWith('sholat-') && (
          <button
            type="button"
            onClick={onDelete}
            title="Hapus habit"
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-rose-600"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
