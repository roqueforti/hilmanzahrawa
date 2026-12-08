# Implementation Checklist — Personal Job Radar

- [x] **Phase 0**: Repository audit, Next.js 16 + Supabase SSR + Tailwind CSS 4 architecture plan
- [x] **Phase 1**: PostgreSQL 15-table migration with UUIDs, indexes, triggers, and strict RLS (`supabase/migrations/20261208000001_personal_job_radar.sql`)
- [x] **Phase 1**: Single-user Supabase Auth middleware, allowlist, and `/radar/login`
- [x] **Phase 2**: Editable Profile Intelligence (`/radar/profile`) seeded with Hilman Zahrawa's verified skills, PT PAL Indonesia & other experiences, and portfolio projects
- [x] **Phase 3**: Job Source Registry & Adapters (`Remote OK`, `Remotive`, `Jobicy`, `We Work Remotely` RSS, plus compliant Manual Import adapters for `Upwork` and `LinkedIn`)
- [x] **Phase 3**: Deduplication, idempotent upserts, freshness status, sync logs, and Vercel Cron (`/api/radar/cron/sync`)
- [x] **Phase 4**: Layer-1 deterministic eligibility filter & Layer-2 AI matching engine with prompt-injection isolation and Zod validation
- [x] **Phase 5**: Overview Dashboard (`/radar`), Job Explorer (`/radar/explorer`), and Job Detail Intelligence (`/radar/jobs/[id]`)
- [x] **Phase 6**: Saved Jobs (`/radar/saved`) and Application Tracker Kanban/Table (`/radar/tracker`)
- [x] **Phase 7**: Grounded AI Application Assistant (`/api/radar/assistant` & `/radar/jobs/[id]?tab=assistant`)
- [x] **Phase 8**: In-app Notifications (`/radar/notifications`), Source Management & Settings (`/radar/settings`), Health check (`/api/radar/health`)
- [x] **Phase 9**: Automated unit/security tests (`tests/radar/radar-core.test.ts`), TypeScript verification, and documentation suite (`docs/*`, `README.md`, `AGENTS.md`)
- [ ] **Post-Deploy Manual Setup**: Execute SQL migration & seed in Supabase dashboard, create authorized Auth user, and set `CRON_SECRET` / `AI_API_KEY` in Vercel environment variables.
