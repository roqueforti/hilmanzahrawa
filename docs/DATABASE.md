# Database Architecture — Personal Job Radar

Migration file: `supabase/migrations/20261208000001_personal_job_radar.sql`
Seed file: `supabase/seed_radar.sql`

## Tables (15)
1. `profiles` — Single-user profile, positioning, summary, preferred roles, completeness score, and revision history.
2. `skills` — Canonical skill catalog with categories (`frontend`, `backend`, `database`, `ai_data`, `design`, `devops`, `other`).
3. `profile_skills` — User-owned skills with proficiency (`familiar`, `working`, `proficient`) and evidence notes.
4. `experiences` — Verified work history with responsibilities and technologies.
5. `portfolio_projects` — Verified portfolio projects with domain, problem, personal contribution, outcomes, and GitHub/live URLs.
6. `user_preferences` — Target country (`Indonesia`), employment type preferences, budget visibility flags, matching weights, thresholds, AI provider, timezone (`Asia/Jakarta`), and notification settings.
7. `job_sources` — Registered source connectors (`API`, `RSS`, `FEED`, `MANUAL`, `OFFICIAL_INTEGRATION`) with sync intervals and status.
8. `source_sync_logs` — Execution history (`jobs_fetched`, `new_jobs`, `updated_jobs`, `duplicate_jobs`, `failed_records`, `duration_ms`, errors).
9. `jobs` — Canonical normalized job listings with original descriptions, parsed compensation, eligibility status, freshness, attribution array, and raw payload.
10. `job_skills` — Normalized skills extracted per job.
11. `job_matches` — AI & deterministic match results stored separately from raw job records, keyed by `(job_id, profile_id)` and `profile_fingerprint`.
12. `saved_jobs` — Shortlisted jobs with priority (`HIGH`, `MEDIUM`, `LOW`), category, and notes.
13. `applications` — Personal application tracker (`INTERESTED` through `HIRED`/`REJECTED`/`WITHDRAWN`/`EXPIRED`), status history, proposal drafts, interview dates, and follow-up dates.
14. `application_notes` — Timestamped notes linked to applications.
15. `notifications` — Deduplicated in-app notifications (`dedupe_key` unique constraint).
