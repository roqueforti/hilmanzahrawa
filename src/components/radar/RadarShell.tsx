'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createBrowserClient } from '@supabase/ssr';
import {
  LayoutDashboard,
  Compass,
  Bookmark,
  Kanban,
  UserCheck,
  Bell,
  Settings,
  LogOut,
  RefreshCw,
  Menu,
  X,
  Radar,
  Wallet,
} from 'lucide-react';

export function isBrowserSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const anon =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    '';
  return Boolean(url.startsWith('https://') && anon && !url.includes('your-project-ref'));
}

export function getBrowserSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const anon =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    '';
  if (!url || !anon || url.includes('your-project-ref')) {
    return null;
  }
  return createBrowserClient(url, anon);
}

export function formatCompensation(job: {
  salary_min?: number | null;
  salary_max?: number | null;
  salary_currency?: string | null;
  compensation_type?: string;
  budget_disclosed?: boolean;
  estimated_usd_min?: number | null;
  estimated_usd_max?: number | null;
}): string {
  if (job.compensation_type === 'unpaid') return 'Unpaid / Volunteer';
  if (job.compensation_type === 'negotiable') return 'Negotiable';
  if (!job.budget_disclosed || (!job.salary_min && !job.salary_max)) {
    return 'Undisclosed Budget';
  }
  const curr = job.salary_currency || 'USD';
  const range =
    job.salary_min && job.salary_max && job.salary_min !== job.salary_max
      ? `${curr} ${job.salary_min.toLocaleString()}–${job.salary_max.toLocaleString()}`
      : `${curr} ${(job.salary_min || job.salary_max || 0).toLocaleString()}`;
  const suffix =
    job.compensation_type === 'hourly'
      ? '/hr'
      : job.compensation_type === 'monthly'
      ? '/mo'
      : job.compensation_type === 'annual'
      ? '/yr'
      : job.compensation_type === 'fixed_price'
      ? ' (fixed)'
      : '';
  const usdHint =
    curr !== 'USD' && (job.estimated_usd_min || job.estimated_usd_max)
      ? ` (~$${(job.estimated_usd_min || job.estimated_usd_max || 0).toLocaleString()} est.)`
      : '';
  return `${range}${suffix}${usdHint}`;
}

export function EligibilityBadge({ status }: { status?: string }) {
  if (status === 'ELIGIBLE') {
    return (
      <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">
        Eligible (ID)
      </span>
    );
  }
  if (status === 'INELIGIBLE') {
    return (
      <span className="inline-flex items-center rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700 ring-1 ring-rose-200">
        Ineligible
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-amber-200">
      Unclear Location
    </span>
  );
}

export function MatchBadge({ score }: { score?: number }) {
  const s = score ?? 0;
  const cls =
    s >= 90
      ? 'bg-emerald-600 text-white'
      : s >= 75
      ? 'bg-sky-600 text-white'
      : s >= 60
      ? 'bg-indigo-100 text-indigo-800'
      : 'bg-slate-100 text-slate-700';
  return (
    <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold ${cls}`}>
      {s}% Match
    </span>
  );
}

const NAV_ITEMS = [
  { href: '/radar', label: 'Overview', icon: LayoutDashboard },
  { href: '/radar/explorer', label: 'Job Explorer', icon: Compass },
  { href: '/radar/saved', label: 'Saved Jobs', icon: Bookmark },
  { href: '/radar/tracker', label: 'Applications', icon: Kanban },
  { href: '/radar/finance', label: 'Finance', icon: Wallet },
  { href: '/radar/profile', label: 'Profile Intel', icon: UserCheck },
  { href: '/radar/notifications', label: 'Notifications', icon: Bell },
  { href: '/radar/settings', label: 'Sources & Settings', icon: Settings },
];

export default function RadarShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/radar/notifications')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.notifications) {
          setUnreadCount(d.notifications.filter((n: { is_read: boolean }) => !n.is_read).length);
        }
      })
      .catch(() => {});
  }, [pathname]);

  async function handleQuickSync() {
    setSyncing(true);
    setSyncMsg(null);
    try {
      const res = await fetch('/api/radar/sync', { method: 'POST', body: JSON.stringify({}) });
      const data = await res.json();
      if (res.ok) {
        const newCount = (data.summaries || []).reduce(
          (sum: number, s: { new_jobs?: number }) => sum + (s.new_jobs || 0),
          0
        );
        setSyncMsg(`Synced (${newCount} new)`);
        router.refresh();
      } else {
        setSyncMsg(data.error || 'Sync failed');
      }
    } catch {
      setSyncMsg('Sync request failed');
    } finally {
      setSyncing(false);
    }
  }

  async function handleLogout() {
    const supabase = getBrowserSupabase();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push('/radar/login');
  }

  return (
    <div className="flex min-h-screen overflow-x-hidden bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-sky-400 shadow-sm">
            <Radar size={18} />
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight text-slate-900">
              Personal <span className="editorial-serif-italic font-normal text-sky-600">Job Radar</span>
            </div>
            <div className="text-[11px] text-slate-500">Private Intelligence</div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === '/radar' ? pathname === '/radar' : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon size={16} />
                  {item.label}
                </span>
                {item.href === '/radar/notifications' && unreadCount > 0 && (
                  <span className="rounded-full bg-sky-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-3 space-y-2">
          <Link
            href="/"
            className="block rounded-lg px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
            View Public Portfolio ↗
          </Link>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/50" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col overflow-y-auto bg-white p-4">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="font-bold text-slate-900">
                Personal <span className="editorial-serif-italic font-normal text-sky-600">Job Radar</span>
              </span>
              <button
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
            </div>
            <nav className="flex-1 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === '/radar' ? pathname === '/radar' : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium ${
                      active ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon size={16} />
                      {item.label}
                    </span>
                    {item.href === '/radar/notifications' && unreadCount > 0 && (
                      <span className="rounded-full bg-sky-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                        {unreadCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
            <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              >
                View Public Portfolio ↗
              </Link>
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50"
              >
                <LogOut size={16} />
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="shrink-0 rounded-lg border border-slate-200 p-2 text-slate-600 lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base font-semibold text-slate-900 sm:text-lg">{title}</h1>
              {subtitle && <p className="truncate text-xs text-slate-500">{subtitle}</p>}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {syncMsg && (
              <span className="text-xs font-medium text-slate-600">{syncMsg}</span>
            )}
            <button
              onClick={handleQuickSync}
              disabled={syncing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={14} className={syncing ? 'animate-spin' : ''} />
              <span>{syncing ? 'Syncing...' : 'Sync Now'}</span>
            </button>
            {actions}
          </div>
        </header>

        <main className="mx-auto w-full min-w-0 max-w-7xl flex-1 overflow-x-hidden p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
