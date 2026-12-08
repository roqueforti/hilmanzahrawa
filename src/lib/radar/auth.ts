import { createServerClient } from '@supabase/ssr';
import { createClient, type User } from '@supabase/supabase-js';
import type { NextResponse } from 'next/server';

const DEFAULT_AUTHORIZED_EMAILS = ['budiarto3788@gmail.com'];

export function getAuthorizedEmails(): string[] {
  const raw = process.env.RADAR_AUTHORIZED_EMAILS || '';
  const parsed = raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return parsed.length > 0 ? parsed : DEFAULT_AUTHORIZED_EMAILS;
}

export function isEmailAuthorized(email: string | null | undefined): boolean {
  if (!email) return false;
  return getAuthorizedEmails().includes(email.trim().toLowerCase());
}

export function isRadarSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const anon =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    '';
  return Boolean(url.startsWith('https://') && anon && !url.includes('your-project-ref'));
}

export async function createRadarServerClient() {
  const { cookies } = await import('next/headers');
  const cookieStore = await cookies();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
  const anon =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    'placeholder-anon-key';

  return createServerClient(url, anon, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Safe to ignore when called from Server Component render
        }
      },
    },
  });
}

/**
 * Server-only Supabase client using SUPABASE_SERVICE_ROLE_KEY.
 * Never import or call this from client components.
 */
export function getRadarAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!url || !serviceKey || url.includes('your-project-ref')) {
    throw new Error('Supabase server credentials are not configured.');
  }
  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export async function getAuthenticatedRadarUser(): Promise<{
  user: User | null;
  authorized: boolean;
  error?: string;
}> {
  if (!isRadarSupabaseConfigured()) {
    return { user: null, authorized: false, error: 'Supabase is not configured.' };
  }

  try {
    const supabase = await createRadarServerClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return { user: null, authorized: false, error: error?.message || 'Unauthorized' };
    }

    if (!isEmailAuthorized(user.email)) {
      return {
        user: null,
        authorized: false,
        error: 'Account is not in the authorized single-user allowlist.',
      };
    }

    return { user, authorized: true };
  } catch (err: unknown) {
    return {
      user: null,
      authorized: false,
      error: err instanceof Error ? err.message : 'Authentication check failed',
    };
  }
}

export async function requireRadarApiAuth(): Promise<
  | { ok: true; user: User }
  | { ok: false; response: NextResponse }
> {
  const { user, authorized, error } = await getAuthenticatedRadarUser();
  if (!authorized || !user) {
    const { NextResponse: NR } = await import('next/server');
    return {
      ok: false,
      response: NR.json(
        { error: error || 'Unauthorized access' },
        { status: 401 }
      ),
    };
  }
  return { ok: true, user };
}

export function verifyCronSecret(request: Request): boolean {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) return false;

  const authHeader = request.headers.get('authorization') || '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const headerSecret = request.headers.get('x-cron-secret') || '';

  return bearer === cronSecret || headerSecret === cronSecret;
}
