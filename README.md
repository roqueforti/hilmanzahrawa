# Hilman Zahrawa — Portfolio & Personal Job Radar

This repository hosts two integrated Next.js App Router applications:
1. **Public Portfolio** (`/`): Hilman Zahrawa's international freelance & full-stack developer portfolio ([hilmanzahrawa.vercel.app](https://hilmanzahrawa.vercel.app)).
2. **Personal Job Radar** (`/radar`): A private, single-user AI-powered international job intelligence platform built to discover, filter, score, and track remote and freelance opportunities accepting applicants from Indonesia.

---

## Personal Job Radar — Quick Start

### 1. Environment Variables
Copy `.env.example` to `.env.local` (for local) or configure in Vercel Project Settings:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-only)
- `RADAR_AUTHORIZED_EMAILS` (e.g. `budiarto3788@gmail.com`)
- `AI_PROVIDER` (`gemini` | `openai` | `anthropic` | `openai_compatible` | `none`)
- `AI_API_KEY` & `AI_MODEL`
- `CRON_SECRET`

### 2. Database Migration & Seed
Run the SQL migration and initial seed in your Supabase SQL Editor:
1. `supabase/migrations/20261208000001_personal_job_radar.sql`
2. `supabase/seed_radar.sql`

Create your single authorized user in **Supabase Auth > Users** with an email matching `RADAR_AUTHORIZED_EMAILS`.

### 3. Running Tests
```bash
npx tsc --noEmit
npx tsx --test tests/radar/radar-core.test.ts
```

### 4. Documentation
See `docs/` for detailed technical documentation:
- [Architecture](docs/ARCHITECTURE.md)
- [Database Schema](docs/DATABASE.md) & [ERD](docs/ERD.md)
- [Job Sources](docs/JOB_SOURCES.md)
- [AI Matching](docs/AI_MATCHING.md)
- [Security](docs/SECURITY.md)
- [Deployment](docs/DEPLOYMENT.md)
- [Testing](docs/TESTING.md)
- [Implementation Checklist](docs/IMPLEMENTATION_CHECKLIST.md)
