'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Trash2, ExternalLink } from 'lucide-react';
import RadarShell, {
  EligibilityBadge,
  MatchBadge,
  formatCompensation,
} from '@/components/radar/RadarShell';
import type { JobWithMatch, SavedPriority } from '@/lib/radar/types';

interface SavedRow {
  id: string;
  job_id: string;
  priority: SavedPriority;
  category: string;
  notes: string;
  is_interested: boolean;
  jobs: JobWithMatch;
}

export default function SavedJobsPage() {
  const [rows, setRows] = useState<SavedRow[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadSaved() {
    setLoading(true);
    try {
      const res = await fetch('/api/radar/saved');
      if (res.ok) {
        const d = await res.json();
        setRows(d.saved_jobs || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSaved();
  }, []);

  async function updateSaved(row: SavedRow, patch: Partial<SavedRow>) {
    await fetch('/api/radar/saved', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        job_id: row.job_id,
        priority: patch.priority ?? row.priority,
        category: patch.category ?? row.category,
        notes: patch.notes ?? row.notes,
        is_interested: patch.is_interested ?? row.is_interested,
      }),
    });
    loadSaved();
  }

  async function removeSaved(jobId: string) {
    await fetch(`/api/radar/saved?job_id=${jobId}`, { method: 'DELETE' });
    loadSaved();
  }

  return (
    <RadarShell
      title="Saved Jobs"
      subtitle="Organize shortlisted opportunities by priority, category, and personal notes"
    >
      {loading ? (
        <div className="h-40 animate-pulse rounded-xl border border-slate-200 bg-white" />
      ) : rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No saved jobs yet. Save opportunities from the Overview or Job Explorer.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {rows.map((row) => {
            const job = row.jobs;
            const match = job?.job_matches?.[0];
            return (
              <div key={row.id} className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <MatchBadge score={match?.match_score} />
                      <EligibilityBadge status={job?.location_restriction_status} />
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {job?.freshness_status}
                      </span>
                    </div>
                    <Link
                      href={`/radar/jobs/${row.job_id}`}
                      className="mt-2 block text-base font-semibold text-slate-900 hover:text-sky-600"
                    >
                      {job?.title}
                    </Link>
                    <div className="text-xs text-slate-500">
                      {job?.company_name} · {formatCompensation(job || {})}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {job?.source_url && (
                      <a
                        href={job.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded p-1.5 text-slate-400 hover:bg-slate-100"
                      >
                        <ExternalLink size={14} />
                      </a>
                    )}
                    <button
                      onClick={() => removeSaved(row.job_id)}
                      className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                  <select
                    value={row.priority}
                    onChange={(e) =>
                      updateSaved(row, { priority: e.target.value as SavedPriority })
                    }
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 font-medium"
                  >
                    <option value="HIGH">Priority: High</option>
                    <option value="MEDIUM">Priority: Medium</option>
                    <option value="LOW">Priority: Low</option>
                  </select>
                  <input
                    defaultValue={row.category}
                    onBlur={(e) => updateSaved(row, { category: e.target.value })}
                    placeholder="Category"
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5"
                  />
                </div>

                <textarea
                  rows={2}
                  defaultValue={row.notes}
                  onBlur={(e) => updateSaved(row, { notes: e.target.value })}
                  placeholder="Add personal notes..."
                  className="w-full rounded-lg border border-slate-300 p-2 text-xs"
                />
              </div>
            );
          })}
        </div>
      )}
    </RadarShell>
  );
}
