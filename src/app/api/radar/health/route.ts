import { NextResponse } from 'next/server';
import { getRadarAdminClient, isRadarSupabaseConfigured } from '@/lib/radar/auth';
import { getAllAdapters } from '@/lib/radar/connectors/registry';

export async function GET() {
  const configured = isRadarSupabaseConfigured();
  let dbHealthy = false;
  let dbError: string | null = null;

  if (configured && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const admin = getRadarAdminClient();
      const { error } = await admin.from('job_sources').select('id').limit(1);
      dbHealthy = !error;
      if (error) dbError = error.message;
    } catch (err) {
      dbError = err instanceof Error ? err.message : 'Database check failed';
    }
  }

  return NextResponse.json({
    service: 'personal-job-radar',
    status: configured && dbHealthy ? 'ok' : 'degraded',
    supabase_configured: configured,
    database_connected: dbHealthy,
    database_error: dbError,
    registered_adapters: getAllAdapters().map((a) => a.getSourceMetadata().slug),
    timestamp: new Date().toISOString(),
  });
}
