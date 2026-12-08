# Security Architecture — Personal Job Radar

## Single-User Authentication & Access Control
1. **Middleware Guard (`src/middleware.ts`)**: Protects `/radar/**` (except `/radar/login`) and `/api/radar/**` (except `/api/radar/health` and `/api/radar/cron/*`).
2. **Email Allowlist (`src/lib/radar/auth.ts`)**: Checks authenticated Supabase user email against `RADAR_AUTHORIZED_EMAILS` (default: `budiarto3788@gmail.com`). Public registration is not exposed anywhere in `/radar`.
3. **API Route Verification**: Every protected `/api/radar/**` handler also calls `requireRadarApiAuth()` on the server (defense in depth).
4. **PostgreSQL Row Level Security (RLS)**: All 15 tables in `supabase/migrations/20261208000001_personal_job_radar.sql` have `ENABLE ROW LEVEL SECURITY` and policies enforcing `auth.uid() = user_id` or `public.is_authorized_radar_user()`.
5. **Cron Authorization**: `/api/radar/cron/sync` requires `Authorization: Bearer <CRON_SECRET>` or `x-cron-secret`.
6. **Secret Isolation**: `SUPABASE_SERVICE_ROLE_KEY`, `AI_API_KEY`, and `CRON_SECRET` are strictly server-side and never serialized to client responses.
7. **Rate Limiting**: `checkRateLimit()` protects `/api/radar/sync` and `/api/radar/assistant`.
