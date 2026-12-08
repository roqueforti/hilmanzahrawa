'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Kanban, Table as TableIcon, Calendar } from 'lucide-react';
import RadarShell, { MatchBadge } from '@/components/radar/RadarShell';
import type { ApplicationStatus } from '@/lib/radar/types';

const STATUSES: ApplicationStatus[] = [
  'INTERESTED',
  'PREPARING',
  'APPLIED',
  'INTERVIEW',
  'OFFER',
  'HIRED',
  'REJECTED',
  'WITHDRAWN',
  'EXPIRED',
];

interface AppRow {
  id: string;
  job_id: string;
  application_status: ApplicationStatus;
  applied_at: string | null;
  expected_budget: string | null;
  contact_person: string | null;
  interview_date: string | null;
  notes: string;
  next_follow_up_at: string | null;
  jobs: {
    id: string;
    title: string;
    company_name: string;
    source_url: string;
    job_sources?: { name: string } | null;
    job_matches?: Array<{ match_score: number }>;
  };
}

export default function ApplicationTrackerPage() {
  const [apps, setApps] = useState<AppRow[]>([]);
  const [view, setView] = useState<'kanban' | 'table'>('kanban');
  const [loading, setLoading] = useState(true);

  async function loadApps() {
    setLoading(true);
    try {
      const res = await fetch('/api/radar/applications');
      if (res.ok) {
        const d = await res.json();
        setApps(d.applications || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadApps();
  }, []);

  async function updateApp(row: AppRow, patch: Partial<AppRow>) {
    if (patch.application_status === 'APPLIED' && row.application_status !== 'APPLIED') {
      const ok = confirm(
        'Confirm you manually submitted this application on the external job platform?'
      );
      if (!ok) return;
    }
    await fetch('/api/radar/applications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        job_id: row.job_id,
        application_status: patch.application_status ?? row.application_status,
        notes: patch.notes ?? row.notes,
        expected_budget: patch.expected_budget ?? row.expected_budget,
        next_follow_up_at: patch.next_follow_up_at ?? row.next_follow_up_at,
      }),
    });
    loadApps();
  }

  return (
    <RadarShell
      title="Application Tracker"
      subtitle={`${apps.length} tracked applications · Manual submission confirmation required`}
      actions={
        <div className="flex rounded-lg border border-slate-300 bg-white p-0.5 text-xs">
          <button
            onClick={() => setView('kanban')}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium ${
              view === 'kanban' ? 'bg-slate-900 text-white' : 'text-slate-600'
            }`}
          >
            <Kanban size={13} /> Board
          </button>
          <button
            onClick={() => setView('table')}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium ${
              view === 'table' ? 'bg-slate-900 text-white' : 'text-slate-600'
            }`}
          >
            <TableIcon size={13} /> Table
          </button>
        </div>
      }
    >
      {loading ? (
        <div className="h-48 animate-pulse rounded-xl border border-slate-200 bg-white" />
      ) : apps.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No tracked applications yet. Open any job detail to mark it as Interested or Preparing.
        </div>
      ) : view === 'kanban' ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {STATUSES.map((st) => {
            const col = apps.filter((a) => a.application_status === st);
            return (
              <div
                key={st}
                className="w-72 shrink-0 rounded-xl border border-slate-200 bg-slate-100/70 p-3"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold tracking-wide text-slate-700">{st}</span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                    {col.length}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {col.map((app) => (
                    <div key={app.id} className="rounded-lg border border-slate-200 bg-white p-3 text-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <MatchBadge score={app.jobs?.job_matches?.[0]?.match_score} />
                        <span className="text-[11px] text-slate-400">
                          {app.jobs?.job_sources?.name}
                        </span>
                      </div>
                      <Link
                        href={`/radar/jobs/${app.job_id}`}
                        className="block font-semibold text-slate-900 hover:text-sky-600"
                      >
                        {app.jobs?.title}
                      </Link>
                      <div className="text-slate-500">{app.jobs?.company_name}</div>

                      <select
                        value={app.application_status}
                        onChange={(e) =>
                          updateApp(app, {
                            application_status: e.target.value as ApplicationStatus,
                          })
                        }
                        className="w-full rounded border border-slate-200 px-2 py-1 text-[11px] font-medium"
                      >
                        {STATUSES.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>

                      <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                        <Calendar size={12} />
                        <input
                          type="date"
                          value={app.next_follow_up_at ? app.next_follow_up_at.slice(0, 10) : ''}
                          onChange={(e) =>
                            updateApp(app, {
                              next_follow_up_at: e.target.value
                                ? new Date(e.target.value).toISOString()
                                : null,
                            })
                          }
                          className="rounded border border-slate-200 px-1.5 py-0.5 text-[11px]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
              <tr>
                <th className="p-3 font-semibold">Role</th>
                <th className="p-3 font-semibold">Company</th>
                <th className="p-3 font-semibold">Status</th>
                <th className="p-3 font-semibold">Follow-Up</th>
                <th className="p-3 font-semibold">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {apps.map((app) => (
                <tr key={app.id}>
                  <td className="p-3 font-semibold text-slate-900">
                    <Link href={`/radar/jobs/${app.job_id}`} className="hover:text-sky-600">
                      {app.jobs?.title}
                    </Link>
                  </td>
                  <td className="p-3 text-slate-600">{app.jobs?.company_name}</td>
                  <td className="p-3">
                    <select
                      value={app.application_status}
                      onChange={(e) =>
                        updateApp(app, {
                          application_status: e.target.value as ApplicationStatus,
                        })
                      }
                      className="rounded border border-slate-200 px-2 py-1 font-medium"
                    >
                      {STATUSES.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-3">
                    <input
                      type="date"
                      value={app.next_follow_up_at ? app.next_follow_up_at.slice(0, 10) : ''}
                      onChange={(e) =>
                        updateApp(app, {
                          next_follow_up_at: e.target.value
                            ? new Date(e.target.value).toISOString()
                            : null,
                        })
                      }
                      className="rounded border border-slate-200 px-2 py-1"
                    />
                  </td>
                  <td className="p-3">
                    <input
                      defaultValue={app.notes}
                      onBlur={(e) => updateApp(app, { notes: e.target.value })}
                      placeholder="Add note..."
                      className="w-full rounded border border-slate-200 px-2 py-1"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </RadarShell>
  );
}
