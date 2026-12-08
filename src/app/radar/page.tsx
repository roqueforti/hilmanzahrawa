'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Bookmark,
  ExternalLink,
  Sparkles,
  Trash2,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import RadarShell, {
  EligibilityBadge,
  MatchBadge,
  formatCompensation,
} from '@/components/radar/RadarShell';
import type { JobWithMatch } from '@/lib/radar/types';

interface DashboardPayload {
  metrics: {
    total_jobs: number;
    new_today: number;
    highly_matched: number;
    eligible_jobs: number;
    unclear_jobs: number;
    saved_jobs: number;
    active_applications: number;
    successful_applications: number;
  };
  charts: {
    discovery_trend: Array<{ date: string; count: number }>;
    score_distribution: {
      excellent: number;
      strong: number;
      potential: number;
      low: number;
      poor: number;
    };
    by_source: Array<{ name: string; count: number }>;
    by_employment_type: Array<{ type: string; count: number }>;
  };
  recommended: JobWithMatch[];
  unclear_opportunities: JobWithMatch[];
  sources: Array<{
    id: string;
    name: string;
    slug: string;
    is_enabled: boolean;
    last_sync_at: string | null;
    last_error: string | null;
  }>;
  profile_completeness: number;
}

export default function RadarOverviewPage() {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadDashboard() {
    setLoading(true);
    try {
      const res = await fetch('/api/radar/dashboard');
      if (res.ok) {
        setData(await res.json());
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function handleSave(jobId: string) {
    await fetch('/api/radar/saved', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ job_id: jobId, priority: 'HIGH', is_interested: true }),
    });
    loadDashboard();
  }

  async function handleDismiss(jobId: string) {
    await fetch(`/api/radar/jobs/${jobId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ job_status: 'DISMISSED' }),
    });
    loadDashboard();
  }

  const m = data?.metrics;

  return (
    <RadarShell
      title="Job Intelligence Overview"
      subtitle="Timezone: Asia/Jakarta · Remote & Freelance Focus (Indonesia Eligible)"
    >
      {loading && !data ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {/* KPI Metrics Grid */}
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'Total Collected Jobs', value: m?.total_jobs ?? 0 },
              { label: 'New Jobs Today', value: m?.new_today ?? 0 },
              { label: 'Highly Matched', value: m?.highly_matched ?? 0 },
              { label: 'Eligible (Indonesia)', value: m?.eligible_jobs ?? 0 },
              { label: 'Unclear Eligibility', value: m?.unclear_jobs ?? 0 },
              { label: 'Saved Jobs', value: m?.saved_jobs ?? 0 },
              { label: 'Active Applications', value: m?.active_applications ?? 0 },
              { label: 'Offers / Hired', value: m?.successful_applications ?? 0 },
            ].map((card) => (
              <div
                key={card.label}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
              >
                <div className="text-xs font-medium text-slate-500">{card.label}</div>
                <div className="mt-1 text-2xl font-bold text-slate-900">{card.value}</div>
              </div>
            ))}
          </section>

          {/* Analytics Row */}
          <section className="grid gap-4 lg:grid-cols-3">
            {/* Score Distribution */}
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h2 className="text-sm font-semibold text-slate-900">Match Score Distribution</h2>
              <div className="mt-3 space-y-2 text-xs">
                {[
                  { label: 'Excellent (90–100)', val: data?.charts.score_distribution.excellent ?? 0, color: 'bg-emerald-500' },
                  { label: 'Strong (75–89)', val: data?.charts.score_distribution.strong ?? 0, color: 'bg-sky-500' },
                  { label: 'Potential (60–74)', val: data?.charts.score_distribution.potential ?? 0, color: 'bg-indigo-500' },
                  { label: 'Low (40–59)', val: data?.charts.score_distribution.low ?? 0, color: 'bg-amber-400' },
                  { label: 'Poor (0–39)', val: data?.charts.score_distribution.poor ?? 0, color: 'bg-slate-300' },
                ].map((row) => {
                  const pct = m?.total_jobs ? Math.round((row.val / m.total_jobs) * 100) : 0;
                  return (
                    <div key={row.label}>
                      <div className="flex justify-between text-slate-600">
                        <span>{row.label}</span>
                        <span className="font-semibold text-slate-900">{row.val}</span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div className={`h-full ${row.color}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Jobs by Source & Employment Type */}
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h2 className="text-sm font-semibold text-slate-900">Jobs by Source & Type</h2>
              <div className="mt-3 space-y-3 text-xs">
                <div>
                  <div className="mb-1.5 font-medium text-slate-500">By Source</div>
                  {(data?.charts.by_source || []).length === 0 ? (
                    <p className="text-slate-400">No synced jobs yet. Click Sync Now above.</p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {data?.charts.by_source.map((s) => (
                        <span
                          key={s.name}
                          className="rounded-md bg-slate-100 px-2 py-1 font-medium text-slate-700"
                        >
                          {s.name}: {s.count}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <div className="mb-1.5 font-medium text-slate-500">By Employment Type</div>
                  <div className="flex flex-wrap gap-1.5">
                    {(data?.charts.by_employment_type || []).map((t) => (
                      <span
                        key={t.type}
                        className="rounded-md bg-sky-50 px-2 py-1 font-medium text-sky-800"
                      >
                        {t.type}: {t.count}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Latest Sync Status */}
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">Source Sync Status</h2>
                <Link href="/radar/settings" className="text-xs font-medium text-sky-600 hover:underline">
                  Manage
                </Link>
              </div>
              <div className="mt-3 space-y-2 text-xs">
                {(data?.sources || []).map((src) => (
                  <div key={src.id} className="flex items-center justify-between border-b border-slate-100 pb-1.5 last:border-0">
                    <div className="flex items-center gap-1.5">
                      {src.last_error ? (
                        <AlertTriangle size={13} className="text-rose-500" />
                      ) : (
                        <CheckCircle2 size={13} className={src.is_enabled ? 'text-emerald-500' : 'text-slate-300'} />
                      )}
                      <span className="font-medium text-slate-700">{src.name}</span>
                    </div>
                    <span className="text-slate-400">
                      {src.last_sync_at
                        ? new Date(src.last_sync_at).toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : src.is_enabled
                        ? 'Pending'
                        : 'Manual / Off'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Recommended Eligible Opportunities */}
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Recommended Eligible Opportunities
                </h2>
                <p className="text-xs text-slate-500">
                  Filtered for Indonesia eligibility and prioritized for freelance, contract, and part-time roles.
                </p>
              </div>
              <Link
                href="/radar/explorer?location_status=ELIGIBLE"
                className="text-xs font-semibold text-sky-600 hover:underline"
              >
                Explore All →
              </Link>
            </div>

            {(data?.recommended || []).length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
                No eligible opportunities collected yet. Click <strong>Sync Now</strong> in the header to fetch jobs from Remote OK, Remotive, Jobicy, and We Work Remotely.
              </div>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {data?.recommended.map((job) => {
                  const match = job.job_matches?.[0];
                  const isSaved = (job.saved_jobs?.length || 0) > 0;
                  return (
                    <div
                      key={job.id}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 p-4 hover:border-slate-300"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <MatchBadge score={match?.match_score} />
                            <EligibilityBadge status={job.location_restriction_status} />
                          </div>
                          <span className="text-[11px] font-medium text-slate-400">
                            {job.freshness_status} · {job.job_sources?.name}
                          </span>
                        </div>

                        <Link
                          href={`/radar/jobs/${job.id}`}
                          className="mt-2.5 block text-sm font-semibold text-slate-900 hover:text-sky-600"
                        >
                          {job.title}
                        </Link>
                        <div className="mt-0.5 text-xs text-slate-600">
                          {job.company_name} · {job.employment_type} · {formatCompensation(job)}
                        </div>

                        {job.required_skills?.length > 0 && (
                          <div className="mt-2.5 flex flex-wrap gap-1">
                            {job.required_skills.slice(0, 6).map((sk) => (
                              <span
                                key={sk}
                                className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-700"
                              >
                                {sk}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                        <div className="flex items-center gap-1.5">
                          <Link
                            href={`/radar/jobs/${job.id}`}
                            className="rounded-md bg-slate-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-800"
                          >
                            Open Detail
                          </Link>
                          <Link
                            href={`/radar/jobs/${job.id}?tab=assistant`}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            <Sparkles size={12} /> Proposal
                          </Link>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleSave(job.id)}
                            className={`rounded-md p-1.5 text-xs ${
                              isSaved
                                ? 'bg-sky-50 text-sky-600'
                                : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                            }`}
                            title="Save job"
                          >
                            <Bookmark size={14} />
                          </button>
                          <button
                            onClick={() => handleDismiss(job.id)}
                            className="rounded-md p-1.5 text-xs text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            title="Dismiss job"
                          >
                            <Trash2 size={14} />
                          </button>
                          <a
                            href={job.source_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            title="Open original job posting"
                          >
                            <ExternalLink size={14} />
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Separate Section: Unclear Location Eligibility */}
          {(data?.unclear_opportunities || []).length > 0 && (
            <section className="rounded-xl border border-amber-200 bg-amber-50/40 p-5">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-amber-950">
                    Jobs Requiring Eligibility Verification (UNCLEAR)
                  </h2>
                  <p className="text-xs text-amber-800">
                    Remote jobs where Indonesia eligibility is not explicitly stated. Review listing before applying.
                  </p>
                </div>
                <Link
                  href="/radar/explorer?location_status=UNCLEAR"
                  className="text-xs font-semibold text-amber-900 hover:underline"
                >
                  View All Unclear →
                </Link>
              </div>
              <div className="grid gap-3 md:grid-cols-3">
                {data?.unclear_opportunities.map((job) => (
                  <Link
                    key={job.id}
                    href={`/radar/jobs/${job.id}`}
                    className="rounded-lg border border-amber-200 bg-white p-3 hover:border-amber-300"
                  >
                    <div className="flex items-center justify-between">
                      <MatchBadge score={job.job_matches?.[0]?.match_score} />
                      <span className="text-[11px] text-slate-400">{job.job_sources?.name}</span>
                    </div>
                    <div className="mt-2 truncate text-sm font-semibold text-slate-900">
                      {job.title}
                    </div>
                    <div className="mt-0.5 truncate text-xs text-slate-500">
                      {job.company_name} · {job.location_text || 'Unspecified'}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </RadarShell>
  );
}
