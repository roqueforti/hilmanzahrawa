import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { isEmailAuthorized, isRadarSupabaseConfigured } from './lib/radar/auth';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isRadarPage = pathname.startsWith('/radar');
  const isRadarApi = pathname.startsWith('/api/radar');

  if (!isRadarPage && !isRadarApi) {
    return NextResponse.next();
  }

  // Publicly accessible endpoints within /radar (login page, health check, cron/webhook endpoints with own secret verification)
  if (
    pathname === '/radar/login' ||
    pathname === '/api/radar/health' ||
    pathname.startsWith('/api/radar/cron/') ||
    pathname === '/api/radar/telegram/webhook'
  ) {
    return NextResponse.next();
  }

  if (!isRadarSupabaseConfigured()) {
    if (isRadarApi) {
      return NextResponse.json(
        { error: 'Supabase authentication is not configured.' },
        { status: 503 }
      );
    }
    const loginUrl = new URL('/radar/login', request.url);
    loginUrl.searchParams.set('error', 'unconfigured');
    return NextResponse.redirect(loginUrl);
  }

  let response = NextResponse.next({
    request: { headers: request.headers },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isEmailAuthorized(user.email)) {
    if (isRadarApi) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const loginUrl = new URL('/radar/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    if (user && !isEmailAuthorized(user.email)) {
      loginUrl.searchParams.set('error', 'forbidden');
    }
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  matcher: ['/radar/:path*', '/api/radar/:path*'],
};
