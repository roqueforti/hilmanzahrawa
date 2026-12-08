# Deployment Guide — Vercel + Supabase

## 1. Supabase Setup
1. Open your Supabase project SQL Editor and run:
   - `supabase/migrations/20261208000001_personal_job_radar.sql`
   - `supabase/seed_radar.sql`
2. In **Authentication > Users**, create the authorized account (`budiarto3788@gmail.com`) and disable public signups in **Authentication > Providers > Email** if not needed elsewhere.

## 2. Vercel Environment Variables
Configure these variables in **Vercel Project Settings > Environment Variables**:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `RADAR_AUTHORIZED_EMAILS`
- `AI_PROVIDER` (`gemini` | `openai` | `anthropic` | `openai_compatible` | `none`)
- `AI_API_KEY`
- `AI_MODEL`
- `CRON_SECRET`
- `APP_URL`

## 3. Scheduled Synchronization
`vercel.json` schedules `/api/radar/cron/sync` every 20 minutes (`*/20 * * * *`). Vercel automatically sends `Authorization: Bearer $CRON_SECRET` when `CRON_SECRET` is configured.
