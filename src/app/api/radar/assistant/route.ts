import { NextResponse } from 'next/server';
import { generateApplicationAssistance } from '@/lib/radar/assistant';
import { getRadarAdminClient, requireRadarApiAuth } from '@/lib/radar/auth';
import { ensureAndLoadRadarProfile } from '@/lib/radar/profile';
import { checkRateLimit } from '@/lib/radar/rate-limit';
import { assistantRequestSchema } from '@/lib/radar/schemas';
import type { JobWithMatch } from '@/lib/radar/types';

export async function POST(request: Request) {
  const auth = await requireRadarApiAuth();
  if (!auth.ok) return auth.response;

  const rl = checkRateLimit(`assistant:${auth.user.id}`, 25, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded for AI assistant' }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = assistantRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid assistant request', issues: parsed.error.issues }, { status: 400 });
  }

  const profile = await ensureAndLoadRadarProfile(auth.user);
  const admin = getRadarAdminClient();

  const { data: job, error } = await admin
    .from('jobs')
    .select('*, job_sources(name, slug, source_type), job_matches(*)')
    .eq('id', parsed.data.job_id)
    .maybeSingle();

  if (error || !job) {
    return NextResponse.json({ error: 'Job not found' }, { status: 404 });
  }

  const result = await generateApplicationAssistance({
    job: job as unknown as JobWithMatch,
    profile,
    task: parsed.data.task,
    draftText: parsed.data.draft_text,
    clientQuestion: parsed.data.client_question,
  });

  return NextResponse.json(result);
}
