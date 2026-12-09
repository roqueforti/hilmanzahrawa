'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Bookmark,
  ExternalLink,
  RefreshCw,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Send,
} from 'lucide-react';
import RadarShell, {
  EligibilityBadge,
  MatchBadge,
  formatCompensation,
} from '@/components/radar/RadarShell';
import type { ApplicationStatus, JobWithMatch } from '@/lib/radar/types';

function JobDetailContent() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const [job, setJob] = useState<JobWithMatch | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'intelligence' | 'assistant'>(
    searchParams.get('tab') === 'assistant' ? 'assistant' : 'intelligence'
  );
  const [reanalyzing, setReanalyzing] = useState(false);

  // Assistant state
  const [assistantTask, setAssistantTask] = useState<
    'proposal' | 'cover_letter' | 'budget_guidance' | 'quality_review' | 'client_qa'
  >('proposal');
  const [draftText, setDraftText] = useState('');
  const [clientQuestion, setClientQuestion] = useState('');
  const [assistantOutput, setAssistantOutput] = useState<{
    content: string;
    keywords_to_emphasize: string[];
    notes: string[];
    provider_used: string;
  } | null>(null);
  const [generating, setGenerating] = useState(false);

  // Application Tracker state
  const [appStatus, setAppStatus] = useState<ApplicationStatus>('INTERESTED');
  const [savingApp, setSavingApp] = useState(false);
  const [appSavedMsg, setAppSavedMsg] = useState('');

  const loadJob = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/radar/jobs/${params.id}`);
      if (res.ok) {
        const data = await res.json();
        setJob(data.job);
        if (data.job?.applications?.[0]?.application_status) {
          setAppStatus(data.job.applications[0].application_status);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    loadJob();
  }, [loadJob]);

  async function handleRegenerate() {
    setReanalyzing(true);
    try {
      await fetch(`/api/radar/jobs/${params.id}`, { method: 'POST' });
      await loadJob();
    } finally {
      setReanalyzing(false);
    }
  }

  async function handleSaveJob() {
    if (!job) return;
    await fetch('/api/radar/saved', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ job_id: job.id, priority: 'HIGH', is_interested: true }),
    });
    loadJob();
  }

  async function handleUpdateApplication(status: ApplicationStatus) {
    if (!job) return;
    if (status === 'APPLIED') {
      const ok = confirm(
        'Confirm that you have manually submitted this application on the external platform?'
      );
      if (!ok) return;
    }
    setSavingApp(true);
    setAppSavedMsg('');
    try {
      const res = await fetch('/api/radar/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          job_id: job.id,
          application_status: status,
          proposal_text: assistantOutput?.content || draftText || '',
        }),
      });
      if (res.ok) {
        setAppStatus(status);
        setAppSavedMsg(`Status updated to ${status}`);
        loadJob();
      }
    } finally {
      setSavingApp(false);
    }
  }

  async function handleRunAssistant() {
    if (!job) return;
    setGenerating(true);
    try {
      const res = await fetch('/api/radar/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          job_id: job.id,
          task: assistantTask,
          draft_text: draftText || undefined,
          client_question: clientQuestion || undefined,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setAssistantOutput(data);
        if (assistantTask === 'proposal' || assistantTask === 'cover_letter') {
          setDraftText(data.content);
        }
      }
    } finally {
      setGenerating(false);
    }
  }

  const match = job?.job_matches?.[0];

  return (
    <RadarShell
      title={job?.title || 'Job Detail Intelligence'}
      subtitle={job ? `${job.company_name} · ${job.job_sources?.name || 'Source'}` : undefined}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/radar/explorer"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft size={14} /> Back to Job Explorer
        </Link>

        {job && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleSaveJob}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Bookmark size={14} />
              {(job.saved_jobs?.length || 0) > 0 ? 'Saved' : 'Save Job'}
            </button>
            <button
              onClick={handleRegenerate}
              disabled={reanalyzing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw size={14} className={reanalyzing ? 'animate-spin' : ''} />
              Re-Evaluate Match
            </button>
            <a
              href={job.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-sky-700"
            >
              <span>Original Application Link</span>
              <ExternalLink size={14} />
            </a>
          </div>
        )}
      </div>

      {loading || !job ? (
        <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white" />
      ) : (
        <div className="space-y-5">
          {/* Tabs */}
          <div className="flex gap-2 overflow-x-auto border-b border-slate-200">
            <button
              onClick={() => setActiveTab('intelligence')}
              className={`shrink-0 whitespace-nowrap border-b-2 px-3 py-2 text-xs font-semibold sm:px-4 sm:text-sm ${
                activeTab === 'intelligence'
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-500'
              }`}
            >
              Job &amp; AI Intelligence
            </button>
            <button
              onClick={() => setActiveTab('assistant')}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-2 text-xs font-semibold sm:px-4 sm:text-sm ${
                activeTab === 'assistant'
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-500'
              }`}
            >
              <Sparkles size={15} /> AI Application Assistant
            </button>
          </div>

          {activeTab === 'intelligence' ? (
            <div className="grid gap-5 lg:grid-cols-3">
              {/* Left 2 Columns: Original Source Information + Description */}
              <div className="min-w-0 space-y-5 lg:col-span-2">
                {/* 1. Job Overview & 2. Company Info & 4-6 Parsed Metadata */}
                <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <MatchBadge score={match?.match_score} />
                    <EligibilityBadge status={job.location_restriction_status} />
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                      Source: {job.job_sources?.name}
                    </span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                      Freshness: {job.freshness_status}
                    </span>
                  </div>

                  <h2 className="mt-3 text-xl font-bold text-slate-900">{job.title}</h2>
                  <p className="text-sm text-slate-600">{job.company_name}</p>

                  <div className="mt-4 grid gap-3 rounded-lg bg-slate-50 p-3.5 text-xs sm:grid-cols-3">
                    <div>
                      <span className="block text-slate-400">Employment & Arrangement</span>
                      <span className="font-semibold text-slate-800">
                        {job.employment_type} · {job.work_arrangement}
                      </span>
                    </div>
                    <div>
                      <span className="block text-slate-400">Compensation (Parsed)</span>
                      <span className="font-semibold text-slate-800">{formatCompensation(job)}</span>
                    </div>
                    <div>
                      <span className="block text-slate-400">Location Stated (Original)</span>
                      <span className="font-semibold text-slate-800">
                        {job.location_text || 'Not specified'}
                      </span>
                    </div>
                  </div>

                  {/* Location Eligibility Reasons */}
                  {job.eligibility_reasons?.length > 0 && (
                    <div className="mt-3 rounded-lg border border-slate-200 p-3 text-xs">
                      <div className="font-semibold text-slate-700">
                        Layer-1 Eligibility Assessment ({job.location_restriction_status})
                      </div>
                      <ul className="mt-1 list-disc pl-4 text-slate-600">
                        {job.eligibility_reasons.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </section>

                {/* 7 & 8. Required & Preferred Skills */}
                <section className="rounded-xl border border-slate-200 bg-white p-5">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Parsed Technical Skills
                  </h3>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {job.required_skills?.length > 0 ? (
                      job.required_skills.map((s) => (
                        <span
                          key={s}
                          className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800"
                        >
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-400">No explicit skills parsed.</span>
                    )}
                  </div>
                </section>

                {/* 3. Original Job Description */}
                <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900">
                      Original Job Description (Untrusted Source Text)
                    </h3>
                    <span className="text-[11px] text-slate-400">
                      Published:{' '}
                      {job.published_at
                        ? new Date(job.published_at).toLocaleDateString('en-US')
                        : 'Unknown'}
                    </span>
                  </div>
                  <div className="overflow-hidden break-words [overflow-wrap:anywhere] whitespace-pre-line text-sm leading-relaxed text-slate-700">
                    {job.description}
                  </div>
                </section>
              </div>

              {/* Right Column: AI Match Analysis + Projects + Application Tracker */}
              <div className="space-y-5">
                {/* 9. AI Match Analysis */}
                <section className="rounded-xl border border-sky-200 bg-sky-50/40 p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900">AI Match Analysis</h3>
                    <span className="rounded bg-white px-2 py-0.5 text-[11px] font-semibold text-sky-700 ring-1 ring-sky-200">
                      {match?.recommendation || 'PENDING'}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700">
                    {match?.reasoning_summary || 'Evaluation pending.'}
                  </p>

                  {match && (
                    <div className="mt-4 space-y-2 text-xs">
                      {[
                        { label: 'Technical Skills', val: match.technical_match },
                        { label: 'Project Experience', val: match.experience_match },
                        { label: 'Responsibilities', val: match.responsibility_match },
                        { label: 'Seniority Fit', val: match.seniority_match },
                      ].map((row) => (
                        <div key={row.label}>
                          <div className="flex justify-between text-slate-600">
                            <span>{row.label}</span>
                            <span className="font-semibold text-slate-900">{row.val}%</span>
                          </div>
                          <div className="mt-1 h-1.5 w-full rounded-full bg-white">
                            <div
                              className="h-full rounded-full bg-sky-600"
                              style={{ width: `${row.val}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* 10. Matching Portfolio Projects */}
                  {match?.relevant_projects && match.relevant_projects.length > 0 && (
                    <div className="mt-4 border-t border-sky-200/70 pt-3">
                      <div className="text-xs font-semibold text-slate-800">
                        Matching Portfolio Projects
                      </div>
                      <ul className="mt-1.5 space-y-1.5 text-xs">
                        {match.relevant_projects.map((p, i) => (
                          <li key={i} className="rounded-md bg-white p-2 text-slate-700">
                            <div className="font-semibold text-slate-900">{p.title}</div>
                            <div className="text-slate-500">{p.reason}</div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* 11. Missing Skills & 12. Potential Risks */}
                  {match?.missing_skills && match.missing_skills.length > 0 && (
                    <div className="mt-4 border-t border-sky-200/70 pt-3 text-xs">
                      <div className="font-semibold text-slate-800">Missing Skills</div>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {match.missing_skills.map((s) => (
                          <span key={s} className="rounded bg-rose-50 px-1.5 py-0.5 text-rose-700">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {match?.potential_concerns && match.potential_concerns.length > 0 && (
                    <div className="mt-4 border-t border-sky-200/70 pt-3 text-xs">
                      <div className="flex items-center gap-1 font-semibold text-amber-800">
                        <AlertTriangle size={13} /> Potential Risks & Concerns
                      </div>
                      <ul className="mt-1 list-disc pl-4 text-amber-900">
                        {match.potential_concerns.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </section>

                {/* 13. Application Status Control */}
                <section className="rounded-xl border border-slate-200 bg-white p-5">
                  <h3 className="text-sm font-semibold text-slate-900">Application Status</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Manually track your progress. Opening external links never auto-marks as Applied.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {(
                      [
                        'INTERESTED',
                        'PREPARING',
                        'APPLIED',
                        'INTERVIEW',
                        'OFFER',
                        'REJECTED',
                      ] as ApplicationStatus[]
                    ).map((st) => (
                      <button
                        key={st}
                        disabled={savingApp}
                        onClick={() => handleUpdateApplication(st)}
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                          appStatus === st
                            ? 'bg-slate-900 text-white'
                            : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                  {appSavedMsg && (
                    <div className="mt-2 flex items-center gap-1 text-xs font-medium text-emerald-700">
                      <CheckCircle2 size={13} /> {appSavedMsg}
                    </div>
                  )}
                </section>
              </div>
            </div>
          ) : (
            /* AI APPLICATION ASSISTANT TAB */
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
                <h3 className="text-sm font-bold text-slate-900">
                  AI Application Assistant (Grounded in Verified Profile)
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'proposal', label: 'Tailored Proposal' },
                    { id: 'cover_letter', label: 'Cover Letter' },
                    { id: 'budget_guidance', label: 'Budget Guidance' },
                    { id: 'quality_review', label: 'Review Draft' },
                    { id: 'client_qa', label: 'Client Q&A' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setAssistantTask(t.id as typeof assistantTask)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                        assistantTask === t.id
                          ? 'bg-slate-900 text-white'
                          : 'border border-slate-200 text-slate-600'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {assistantTask === 'client_qa' && (
                  <input
                    value={clientQuestion}
                    onChange={(e) => setClientQuestion(e.target.value)}
                    placeholder="Paste client screening question..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                )}

                <textarea
                  rows={12}
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  placeholder="Generated proposal/cover letter appears here. You can edit freely before copying or saving to tracker."
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm leading-relaxed"
                />

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={handleRunAssistant}
                    disabled={generating}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    <Sparkles size={14} />
                    {generating ? 'Generating...' : 'Generate Draft'}
                  </button>
                  <button
                    onClick={() => handleUpdateApplication('PREPARING')}
                    disabled={savingApp}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Send size={14} /> Save Draft to Application Tracker
                  </button>
                </div>
              </div>

              <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
                <h3 className="text-sm font-bold text-slate-900">
                  Keywords & Recommendations
                </h3>
                {assistantOutput ? (
                  <div className="space-y-4 text-xs">
                    <div>
                      <div className="font-semibold text-slate-700">Keywords to Emphasize</div>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {assistantOutput.keywords_to_emphasize.map((kw) => (
                          <span
                            key={kw}
                            className="rounded bg-sky-50 px-2 py-0.5 font-medium text-sky-800"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>

                    {assistantTask === 'quality_review' || assistantTask === 'budget_guidance' ? (
                      <div className="rounded-lg bg-slate-50 p-3 text-slate-700 whitespace-pre-line">
                        {assistantOutput.content}
                      </div>
                    ) : null}

                    <div className="rounded-lg border border-slate-200 p-3 text-slate-500">
                      <div>Engine: {assistantOutput.provider_used}</div>
                      {assistantOutput.notes.map((n, i) => (
                        <div key={i}>• {n}</div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">
                    Click <strong>Generate Draft</strong> to create a tailored proposal, cover letter, or budget guidance using your verified profile and portfolio projects.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </RadarShell>
  );
}

export default function JobDetailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <JobDetailContent />
    </Suspense>
  );
}
