# System Architecture — Personal Job Radar

## Overview
Personal Job Radar is built with **Next.js App Router (TypeScript)**, **Tailwind CSS**, **Supabase (PostgreSQL + Auth + RLS)**, and **Vercel Cron**.

## Module Separation
- `src/middleware.ts`: Request-level session & allowlist guard for `/radar/**` and `/api/radar/**`.
- `src/lib/radar/auth.ts`: Supabase SSR server client, allowlist validation, `CRON_SECRET` validation, and server-only admin client.
- `src/lib/radar/profile.ts`: Profile Intelligence CRUD, auto-provisioning from verified skills/experiences/projects, completeness calculation, and profile fingerprinting.
- `src/lib/radar/connectors/`: Pluggable `JobSourceAdapter` implementations (`remoteok.ts`, `remotive.ts`, `jobicy.ts`, `weworkremotely.ts`, `upwork.ts`, `linkedin.ts`, `registry.ts`).
- `src/lib/radar/eligibility.ts`: Layer-1 deterministic eligibility filter (`ELIGIBLE` | `INELIGIBLE` | `UNCLEAR`), employment-type match, freshness computation, and approximate USD compensation estimation.
- `src/lib/radar/scoring.ts`: Layer-2 weighted scoring + provider-independent LLM evaluation with prompt-injection isolation and Zod schema validation.
- `src/lib/radar/sync.ts`: Sync orchestrator with per-source locking, retry/timeout handling, cross-source deduplication, attribution preservation, idempotent upserts, and non-blocking AI evaluation.
- `src/lib/radar/assistant.ts`: Profile-grounded proposal, cover letter, budget guidance, draft review, and client Q&A generator.
- `src/app/api/radar/**`: RESTful Route Handlers with Zod input validation and rate limiting.
- `src/app/radar/**`: SaaS dashboard UI (`Overview`, `Job Explorer`, `Job Detail Intelligence`, `Saved Jobs`, `Application Tracker`, `Profile Intel`, `Notifications`, `Settings & Sources`).
