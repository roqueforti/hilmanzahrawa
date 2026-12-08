'use client';

import React, { useEffect, useState } from 'react';
import { RefreshCw, CheckCircle2, AlertTriangle, Send } from 'lucide-react';
import RadarShell from '@/components/radar/RadarShell';
import type { RadarProfile, UserPreferences } from '@/lib/radar/types';

interface SourceRow {
  id: string;
  name: string;
  slug: string;
  source_type: string;
  integration_method: string;
  is_enabled: boolean;
  sync_interval_minutes: number;
  rate_limit_info: string | null;
  last_sync_at: string | null;
  last_success_at: string | null;
  last_error: string | null;
  jobs_collected: number;
}

export default function SettingsAndSourcesPage() {
  const [sources, setSources] = useState<SourceRow[]>([]);
  const [prefs, setPrefs] = useState<UserPreferences | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncingSlug, setSyncingSlug] = useState<string | null>(null);
  const [telegramConfigured, setTelegramConfigured] = useState<boolean>(false);
  const [testingTelegram, setTestingTelegram] = useState(false);
  const [msg, setMsg] = useState('');

  async function loadAll() {
    setLoading(true);
    try {
      const [srcRes, profRes, notifRes] = await Promise.all([
        fetch('/api/radar/sources'),
        fetch('/api/radar/profile'),
        fetch('/api/radar/notifications'),
      ]);
      if (srcRes.ok) {
        const s = await srcRes.json();
        setSources(s.sources || []);
      }
      if (profRes.ok) {
        const p = await profRes.json();
        setPrefs((p.profile as RadarProfile)?.preferences || null);
      }
      if (notifRes.ok) {
        const n = await notifRes.json();
        setTelegramConfigured(Boolean(n.telegram_configured));
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function toggleSource(src: SourceRow) {
    await fetch('/api/radar/sources', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: src.id, is_enabled: !src.is_enabled }),
    });
    loadAll();
  }

  async function syncSingle(slug: string) {
    setSyncingSlug(slug);
    setMsg('');
    try {
      const res = await fetch('/api/radar/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source_slug: slug }),
      });
      const d = await res.json();
      if (res.ok && d.summaries?.[0]) {
        const sum = d.summaries[0];
        setMsg(`${sum.source_name}: ${sum.status} (${sum.new_jobs} new, ${sum.duplicate_jobs} dupes)`);
      }
      loadAll();
    } finally {
      setSyncingSlug(null);
    }
  }

  async function savePreferences() {
    if (!prefs) return;
    setMsg('');
    const res = await fetch('/api/radar/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update_preferences', payload: prefs }),
    });
    const d = await res.json();
    if (res.ok) {
      setMsg('Preferences saved. Re-run job matching in Profile Intel to apply new weights.');
    } else {
      setMsg(d.error || 'Failed to save preferences');
    }
  }

  return (
    <RadarShell
      title="Settings & Job Source Management"
      subtitle="Configure permitted job connectors, matching weights, timezone, and notifications"
    >
      {loading ? (
        <div className="h-48 animate-pulse rounded-xl border border-slate-200 bg-white" />
      ) : (
        <div className="space-y-6">
          {msg && (
            <div className="rounded-lg border border-sky-200 bg-sky-50 px-4 py-2.5 text-xs font-medium text-sky-900">
              {msg}
            </div>
          )}

          {/* Job Sources Table */}
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-3 text-sm font-bold text-slate-900">Job Source Connectors</h2>
            <div className="space-y-3">
              {sources.map((src) => (
                <div
                  key={src.id}
                  className="flex flex-col justify-between gap-3 rounded-lg border border-slate-200 p-4 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      {src.last_error ? (
                        <AlertTriangle size={15} className="text-rose-500" />
                      ) : (
                        <CheckCircle2
                          size={15}
                          className={src.is_enabled ? 'text-emerald-500' : 'text-slate-300'}
                        />
                      )}
                      <span className="text-sm font-semibold text-slate-900">{src.name}</span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {src.source_type}
                      </span>
                      <span className="text-xs font-semibold text-sky-700">
                        {src.jobs_collected} jobs
                      </span>
                    </div>
                    <div className="text-xs text-slate-500">
                      Method: {src.integration_method} · Interval: {src.sync_interval_minutes}m
                    </div>
                    {src.rate_limit_info && (
                      <div className="text-[11px] text-slate-400">{src.rate_limit_info}</div>
                    )}
                    {src.last_error && (
                      <div className="text-xs font-medium text-rose-600">
                        Last status/error: {src.last_error}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => syncSingle(src.slug)}
                      disabled={syncingSlug === src.slug}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <RefreshCw size={13} className={syncingSlug === src.slug ? 'animate-spin' : ''} />
                      Sync
                    </button>
                    <button
                      onClick={() => toggleSource(src)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                        src.is_enabled
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {src.is_enabled ? 'Enabled' : 'Disabled'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Matching & Notification Preferences */}
          {prefs && (
            <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <h2 className="text-sm font-bold text-slate-900">
                Matching Preferences & Notification Controls
              </h2>

              <div className="grid gap-4 text-xs sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">Target Country</label>
                  <input
                    value={prefs.target_country}
                    onChange={(e) => setPrefs({ ...prefs, target_country: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">Timezone</label>
                  <input
                    value={prefs.timezone}
                    onChange={(e) => setPrefs({ ...prefs, timezone: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">Min Notification Score</label>
                  <input
                    type="number"
                    value={prefs.min_notification_score}
                    onChange={(e) =>
                      setPrefs({ ...prefs, min_notification_score: Number(e.target.value) })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4 text-xs">
                <label className="flex items-center gap-2 font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={prefs.include_unclear_location}
                    onChange={(e) =>
                      setPrefs({ ...prefs, include_unclear_location: e.target.checked })
                    }
                  />
                  Show Unclear Location Opportunities
                </label>
                <label className="flex items-center gap-2 font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={prefs.include_unpaid_budgets}
                    onChange={(e) =>
                      setPrefs({ ...prefs, include_unpaid_budgets: e.target.checked })
                    }
                  />
                  Include Unpaid Roles
                </label>
                <label className="flex items-center gap-2 font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={prefs.include_undisclosed_budgets}
                    onChange={(e) =>
                      setPrefs({ ...prefs, include_undisclosed_budgets: e.target.checked })
                    }
                  />
                  Include Undisclosed Budgets
                </label>
                <label className="flex items-center gap-2 font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={prefs.notifications_enabled}
                    onChange={(e) =>
                      setPrefs({ ...prefs, notifications_enabled: e.target.checked })
                    }
                  />
                  Enable In-App Notifications
                </label>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-800">
                      Telegram Bot Push Alerts:{' '}
                      <span className={telegramConfigured ? 'text-emerald-700' : 'text-amber-700'}>
                        {telegramConfigured ? 'Connected' : 'Not configured on server'}
                      </span>
                    </p>
                    <p className="mt-0.5 text-slate-500">
                      Sends instant Telegram alerts for new jobs scoring ≥ {prefs.min_notification_score}% outside quiet hours ({prefs.quiet_hours_start || '23:00'}–{prefs.quiet_hours_end || '07:00'} {prefs.timezone}).
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={testingTelegram || !telegramConfigured}
                    onClick={async () => {
                      setTestingTelegram(true);
                      setMsg('');
                      try {
                        const res = await fetch('/api/radar/notifications', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ action: 'test_telegram' }),
                        });
                        const data = await res.json();
                        setMsg(res.ok ? 'Test Telegram message sent.' : data.error || 'Failed to send test');
                      } finally {
                        setTestingTelegram(false);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                  >
                    <Send size={13} />
                    {testingTelegram ? 'Sending...' : 'Send Test Telegram'}
                  </button>
                </div>
              </div>

              <button
                onClick={savePreferences}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Save Preferences
              </button>
            </section>
          )}
        </div>
      )}
    </RadarShell>
  );
}
