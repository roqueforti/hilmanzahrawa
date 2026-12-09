'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Search,
  Plus,
  ExternalLink,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import RadarShell, {
  EligibilityBadge,
  MatchBadge,
  formatCompensation,
} from '@/components/radar/RadarShell';
import type { JobWithMatch } from '@/lib/radar/types';

function JobExplorerContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [employmentType, setEmploymentType] = useState(searchParams.get('employment_type') || 'all');
  const [orgCategory, setOrgCategory] = useState(searchParams.get('org_category') || 'all');
  const [locationStatus, setLocationStatus] = useState(searchParams.get('location_status') || 'all');
  const [sourceSlug, setSourceSlug] = useState(searchParams.get('source') || 'all');
  const [minScore, setMinScore] = useState(searchParams.get('min_score') || '0');
  const [skill, setSkill] = useState(searchParams.get('skill') || '');
  const [budgetMin, setBudgetMin] = useState(searchParams.get('budget_min') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'best_match');
  const [page, setPage] = useState(Number(searchParams.get('page') || '1'));

  const [jobs, setJobs] = useState<JobWithMatch[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const [showImport, setShowImport] = useState(false);
  const [importForm, setImportForm] = useState({
    source_slug: 'upwork',
    title: '',
    company_name: '',
    source_url: '',
    description: '',
    employment_type: 'freelance',
    location_text: 'Remote - Worldwide',
    salary_min: '',
    salary_currency: 'USD',
    compensation_type: 'fixed_price',
    required_skills: '',
  });
  const [importing, setImporting] = useState(false);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (employmentType !== 'all') params.set('employment_type', employmentType);
    if (orgCategory !== 'all') params.set('org_category', orgCategory);
    if (locationStatus !== 'all') params.set('location_status', locationStatus);
    if (sourceSlug !== 'all') params.set('source', sourceSlug);
    if (minScore !== '0') params.set('min_score', minScore);
    if (skill) params.set('skill', skill);
    if (budgetMin) params.set('budget_min', budgetMin);
    if (sort !== 'best_match') params.set('sort', sort);
    params.set('page', String(page));

    router.replace(`/radar/explorer?${params.toString()}`, { scroll: false });

    try {
      const res = await fetch(`/api/radar/jobs?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setJobs(data.jobs || []);
        setTotalPages(data.pagination?.total_pages || 1);
        setTotal(data.pagination?.total || 0);
      }
    } finally {
      setLoading(false);
    }
  }, [q, employmentType, orgCategory, locationStatus, sourceSlug, minScore, skill, budgetMin, sort, page, router]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  async function handleSave(jobId: string) {
    await fetch('/api/radar/saved', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ job_id: jobId, priority: 'MEDIUM', is_interested: true }),
    });
    fetchJobs();
  }

  async function handleManualImport(e: React.FormEvent) {
    e.preventDefault();
    setImporting(true);
    try {
      const res = await fetch('/api/radar/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source_slug: importForm.source_slug,
          title: importForm.title,
          company_name: importForm.company_name || 'Client / Confidential',
          source_url: importForm.source_url,
          description: importForm.description,
          employment_type: importForm.employment_type,
          work_arrangement: 'remote',
          location_text: importForm.location_text,
          salary_min: importForm.salary_min ? Number(importForm.salary_min) : null,
          salary_currency: importForm.salary_currency || 'USD',
          compensation_type: importForm.compensation_type,
          required_skills: importForm.required_skills
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        }),
      });
      if (res.ok) {
        setShowImport(false);
        setImportForm({
          source_slug: 'upwork',
          title: '',
          company_name: '',
          source_url: '',
          description: '',
          employment_type: 'freelance',
          location_text: 'Remote - Worldwide',
          salary_min: '',
          salary_currency: 'USD',
          compensation_type: 'fixed_price',
          required_skills: '',
        });
        fetchJobs();
      }
    } finally {
      setImporting(false);
    }
  }

  return (
    <RadarShell
      title="Job Explorer"
      subtitle={`${total} matching opportunities · All budgets & undisclosed roles included by default`}
      actions={
        <button
          onClick={() => setShowImport(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
        >
          <Plus size={14} /> Import Job
        </button>
      }
    >
      <div className="space-y-4">
        {/* Filters Bar */}
        <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative lg:col-span-2">
            <Search size={15} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Search title, company, or description..."
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-sky-500"
            />
          </div>

          <select
            value={locationStatus}
            onChange={(e) => {
              setLocationStatus(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="all">All Location Eligibility</option>
            <option value="ELIGIBLE">Eligible (Indonesia)</option>
            <option value="UNCLEAR">Unclear Location</option>
            <option value="INELIGIBLE">Ineligible</option>
          </select>

          <select
            value={employmentType}
            onChange={(e) => {
              setEmploymentType(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="all">All Employment Types</option>
            <option value="freelance">Freelance</option>
            <option value="contract">Contract</option>
            <option value="part_time">Part-time</option>
            <option value="full_time">Full-time</option>
            <option value="unknown">Unspecified</option>
          </select>

          <select
            value={sourceSlug}
            onChange={(e) => {
              setSourceSlug(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="all">All Sources</option>
            <option value="remote-ok">Remote OK</option>
            <option value="remotive">Remotive</option>
            <option value="jobicy">Jobicy</option>
            <option value="we-work-remotely">We Work Remotely</option>
            <option value="upwork">Upwork (Manual)</option>
            <option value="linkedin">LinkedIn (Manual)</option>
          </select>

          <select
            value={orgCategory}
            onChange={(e) => {
              setOrgCategory(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="all">All Org Categories</option>
            <option value="BUMN">BUMN</option>
            <option value="BUMD">BUMD / BUMC / BUMJ</option>
            <option value="PEMERINTAHAN">Pemerintahan / ASN</option>
            <option value="SOFTWARE_HOUSE">Software House / Agency</option>
            <option value="STARTUP">Startup / SaaS</option>
            <option value="SWASTA">Swasta / Corporate</option>
          </select>

          <select
            value={minScore}
            onChange={(e) => {
              setMinScore(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="0">Any Match Score</option>
            <option value="90">90%+ (Excellent)</option>
            <option value="75">75%+ (Strong)</option>
            <option value="60">60%+ (Potential)</option>
          </select>

          <input
            type="text"
            value={skill}
            onChange={(e) => {
              setSkill(e.target.value);
              setPage(1);
            }}
            placeholder="Filter skill (e.g. Next.js, Laravel)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-500"
          />

          <div className="flex gap-2">
            <input
              type="number"
              value={budgetMin}
              onChange={(e) => {
                setBudgetMin(e.target.value);
                setPage(1);
              }}
              placeholder="Min USD (opt.)"
              className="w-1/2 rounded-lg border border-slate-300 px-2.5 py-2 text-sm outline-none focus:border-sky-500"
            />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-1/2 rounded-lg border border-slate-300 px-2 py-2 text-sm"
            >
              <option value="best_match">Best Match</option>
              <option value="newest">Newest</option>
              <option value="highest_budget">Highest Budget</option>
              <option value="recently_discovered">Recently Found</option>
            </select>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white" />
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            No jobs match your active filters. Try clearing filters or running a manual sync.
          </div>
        ) : (
          <div className="space-y-2.5">
            {jobs.map((job) => {
              const match = job.job_matches?.[0];
              const isSaved = (job.saved_jobs?.length || 0) > 0;
              return (
                <div
                  key={job.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 hover:border-slate-300 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <MatchBadge score={match?.match_score} />
                      <EligibilityBadge status={job.location_restriction_status} />
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {job.employment_type}
                      </span>
                      {(job as unknown as { org_category?: string }).org_category && (
                        <span className="rounded bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                          {(job as unknown as { org_category?: string }).org_category}
                        </span>
                      )}
                      <span className="text-xs text-slate-400">
                        {job.job_sources?.name} · {job.freshness_status}
                      </span>
                    </div>

                    <Link
                      href={`/radar/jobs/${job.id}`}
                      className="mt-1.5 block text-base font-semibold text-slate-900 hover:text-sky-600"
                    >
                      {job.title}
                    </Link>
                    <div className="text-xs text-slate-600">
                      {job.company_name} · {job.location_text || 'Remote'} · {formatCompensation(job)}
                    </div>

                    {match?.reasoning_summary && (
                      <p className="mt-1.5 line-clamp-2 text-xs text-slate-500">
                        {match.reasoning_summary}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      onClick={() => handleSave(job.id)}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                        isSaved
                          ? 'border-sky-200 bg-sky-50 text-sky-700'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <Bookmark size={14} className="inline mr-1" />
                      {isSaved ? 'Saved' : 'Save'}
                    </button>
                    <Link
                      href={`/radar/jobs/${job.id}`}
                      className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      Inspect
                    </Link>
                    <a
                      href={job.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50"
                      title="Original URL"
                    >
                      <ExternalLink size={15} />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs">
            <span className="text-slate-600">
              Page {page} of {totalPages} ({total} total)
            </span>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 disabled:opacity-40"
              >
                <ChevronLeft size={14} /> Prev
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 disabled:opacity-40"
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Manual Job Import Modal (Upwork / LinkedIn / Custom) */}
      {showImport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                Manual Job Import (Upwork / LinkedIn / Direct)
              </h2>
              <button onClick={() => setShowImport(false)} className="text-slate-400 hover:text-slate-700">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleManualImport} className="space-y-3 text-sm">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Source</label>
                  <select
                    value={importForm.source_slug}
                    onChange={(e) => setImportForm({ ...importForm, source_slug: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-2"
                  >
                    <option value="upwork">Upwork</option>
                    <option value="linkedin">LinkedIn</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Employment Type</label>
                  <select
                    value={importForm.employment_type}
                    onChange={(e) => setImportForm({ ...importForm, employment_type: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-2"
                  >
                    <option value="freelance">Freelance</option>
                    <option value="contract">Contract</option>
                    <option value="part_time">Part-time</option>
                    <option value="full_time">Full-time</option>
                  </select>
                </div>
              </div>

              <input
                required
                placeholder="Job Title"
                value={importForm.title}
                onChange={(e) => setImportForm({ ...importForm, title: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  placeholder="Company / Client Name"
                  value={importForm.company_name}
                  onChange={(e) => setImportForm({ ...importForm, company_name: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
                <input
                  placeholder="Location Text (e.g. Worldwide)"
                  value={importForm.location_text}
                  onChange={(e) => setImportForm({ ...importForm, location_text: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <input
                required
                type="url"
                placeholder="Original Listing URL (https://...)"
                value={importForm.source_url}
                onChange={(e) => setImportForm({ ...importForm, source_url: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <input
                  type="number"
                  placeholder="Budget (opt.)"
                  value={importForm.salary_min}
                  onChange={(e) => setImportForm({ ...importForm, salary_min: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-2"
                />
                <input
                  placeholder="Currency (USD)"
                  value={importForm.salary_currency}
                  onChange={(e) => setImportForm({ ...importForm, salary_currency: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-2"
                />
                <select
                  value={importForm.compensation_type}
                  onChange={(e) => setImportForm({ ...importForm, compensation_type: e.target.value })}
                  className="rounded-lg border border-slate-300 px-2 py-2"
                >
                  <option value="fixed_price">Fixed Price</option>
                  <option value="hourly">Hourly</option>
                  <option value="monthly">Monthly</option>
                  <option value="undisclosed">Undisclosed</option>
                </select>
              </div>
              <input
                placeholder="Skills (comma-separated, e.g. Next.js, Laravel, TypeScript)"
                value={importForm.required_skills}
                onChange={(e) => setImportForm({ ...importForm, required_skills: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
              <textarea
                required
                rows={5}
                placeholder="Paste original job description..."
                value={importForm.description}
                onChange={(e) => setImportForm({ ...importForm, description: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowImport(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={importing}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                >
                  {importing ? 'Evaluating...' : 'Import & Analyze'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </RadarShell>
  );
}

export default function JobExplorerPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <JobExplorerContent />
    </Suspense>
  );
}
