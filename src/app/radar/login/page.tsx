'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Lock, Radar, AlertCircle, ArrowRight } from 'lucide-react';
import { getBrowserSupabase, isBrowserSupabaseConfigured } from '@/components/radar/RadarShell';

function RadarLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') || '/radar';
  const errCode = searchParams.get('error');
  const configured = isBrowserSupabaseConfigured();

  const [email, setEmail] = useState('budiarto3788@gmail.com');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      const savedPref = localStorage.getItem('radar_remember_login');
      const savedEmail = localStorage.getItem('radar_remembered_email');
      if (savedPref === 'false') {
        setRememberMe(false);
      } else {
        setRememberMe(true);
        if (savedEmail) setEmail(savedEmail);
      }
    } catch {
      // Ignore storage access errors
    }

    const supabase = getBrowserSupabase();
    if (!supabase) return;

    // If user opted into Remember Login and still has a valid session, skip login form
    supabase.auth.getUser().then(({ data }) => {
      if (data?.user) {
        const pref = localStorage.getItem('radar_remember_login');
        const activeTab = sessionStorage.getItem('radar_session_active');
        if (pref === 'false' && !activeTab) {
          supabase.auth.signOut();
          return;
        }
        router.replace(nextPath);
      }
    });
  }, [nextPath, router]);
  const [error, setError] = useState(
    errCode === 'forbidden'
      ? 'This account is not authorized for Personal Job Radar.'
      : errCode === 'unconfigured' || !configured
      ? 'Supabase is not configured on Vercel yet. Add NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY in Vercel Project Settings > Environment Variables, then redeploy.'
      : ''
  );

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    const supabase = getBrowserSupabase();
    if (!supabase) {
      setError(
        'Supabase is not configured on Vercel yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in Vercel Environment Variables and redeploy.'
      );
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { error: authErr } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authErr) {
        setError(authErr.message);
        setLoading(false);
        return;
      }

      try {
        localStorage.setItem('radar_remember_login', rememberMe ? 'true' : 'false');
        if (rememberMe) {
          localStorage.setItem('radar_remembered_email', email.trim());
        } else {
          localStorage.removeItem('radar_remembered_email');
          sessionStorage.setItem('radar_session_active', '1');
        }
      } catch {
        // Ignore storage access errors
      }

      router.push(nextPath);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in');
      setLoading(false);
    }
  }

  return (
    <div
      className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10"
      style={{
        background: '#f8fafc',
        backgroundImage:
          'radial-gradient(ellipse at 50% 20%, rgba(56, 189, 248, 0.14) 0%, rgba(248, 250, 252, 0.96) 65%)',
      }}
    >
      {/* Subtle studio glow matching landing page */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[14%] h-[360px] w-[540px] -translate-x-1/2 rounded-full blur-[55px]"
        style={{
          background:
            'radial-gradient(circle, rgba(14, 165, 233, 0.16) 0%, rgba(248, 250, 252, 0) 70%)',
        }}
      />

      <div
        className="relative z-10 w-full max-w-[440px] rounded-[28px] border border-slate-200 bg-white p-8 sm:p-10"
        style={{
          boxShadow:
            '0 20px 50px -12px rgba(15, 23, 42, 0.08), 0 4px 12px rgba(0, 0, 0, 0.03)',
        }}
      >
        <div className="mb-7 flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-sky-400 shadow-lg shadow-slate-900/15">
            <Radar size={24} />
          </div>
          <h1 className="text-[1.85rem] font-extrabold tracking-tight text-slate-900">
            Personal{' '}
            <span
              className="editorial-serif-italic font-normal text-sky-600"
            >
              Job Radar
            </span>
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
            Private single-user job intelligence workspace.
          </p>
        </div>

        {error && (
          <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50/90 p-3.5 text-xs font-medium leading-relaxed text-rose-700">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Authorized Email
            </label>
            <input
              type="email"
              name="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:bg-white focus:ring-3 focus:ring-sky-500/15"
            />
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Password
            </label>
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your Supabase Auth password"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:bg-white focus:ring-3 focus:ring-sky-500/15"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 pt-0.5 text-xs font-medium text-slate-600 select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
            />
            <span>Remember login on this browser</span>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-slate-900 px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-slate-900/15 transition hover:bg-sky-600 disabled:opacity-50"
          >
            <Lock size={15} />
            <span>{loading ? 'Signing in...' : 'Open Job Radar'}</span>
            {!loading && <ArrowRight size={15} />}
          </button>
        </form>

        <div className="mt-7 border-t border-slate-100 pt-5 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-sky-600"
          >
            ← Back to Public Portfolio
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function RadarLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <RadarLoginForm />
    </Suspense>
  );
}
