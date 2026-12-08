-- ============================================================================
-- INITIAL SEED FOR PERSONAL JOB RADAR (Job Sources + Verified Skills)
-- Note: Profile row is auto-provisioned for the authorized Supabase Auth user
-- on first authenticated access, or seeded via server-side bootstrap.
-- ============================================================================

INSERT INTO public.job_sources (name, slug, source_type, base_url, integration_method, is_enabled, sync_interval_minutes, rate_limit_info)
VALUES
  ('Remote OK', 'remote-ok', 'API', 'https://remoteok.com/api', 'Public JSON API with User-Agent attribution', TRUE, 30, 'Public feed; respect 30-min minimum interval'),
  ('Remotive', 'remotive', 'API', 'https://remotive.com/api/remote-jobs', 'Public JSON API (category=software-dev)', TRUE, 30, 'Remotive public API; max 4 req/day recommended for full feed, 30m limit-capped queries'),
  ('Jobicy', 'jobicy', 'API', 'https://jobicy.com/api/v2/remote-jobs', 'Public JSON v2 API', TRUE, 30, 'Public API up to 50 recent jobs per request'),
  ('We Work Remotely', 'we-work-remotely', 'RSS', 'https://weworkremotely.com/categories/remote-programming-jobs.rss', 'Public RSS 2.0 Feed', TRUE, 30, 'Standard RSS polling'),
  ('Upwork (Manual Import / Official API)', 'upwork', 'MANUAL', 'https://www.upwork.com', 'Manual job import or Official OAuth2 GraphQL API (requires partner approval)', FALSE, 60, 'Official API requires client credentials; unauthenticated scraping prohibited'),
  ('LinkedIn Jobs (Manual Import)', 'linkedin', 'MANUAL', 'https://www.linkedin.com/jobs', 'Manual job URL/text import (no public unauthenticated search API)', FALSE, 60, 'Direct scraping prohibited by ToS; use manual import')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.skills (name, slug, category)
VALUES
  ('Next.js', 'nextjs', 'frontend'),
  ('React', 'react', 'frontend'),
  ('TypeScript', 'typescript', 'frontend'),
  ('JavaScript', 'javascript', 'frontend'),
  ('HTML', 'html', 'frontend'),
  ('CSS', 'css', 'frontend'),
  ('Tailwind CSS', 'tailwind-css', 'frontend'),
  ('Alpine.js', 'alpinejs', 'frontend'),
  ('Inertia.js', 'inertiajs', 'frontend'),
  ('Laravel', 'laravel', 'backend'),
  ('PHP', 'php', 'backend'),
  ('Node.js', 'nodejs', 'backend'),
  ('REST API', 'rest-api', 'backend'),
  ('Authentication & Authorization', 'auth-rbac', 'backend'),
  ('SQL', 'sql', 'database'),
  ('PostgreSQL', 'postgresql', 'database'),
  ('MySQL', 'mysql', 'database'),
  ('SQLite', 'sqlite', 'database'),
  ('Supabase', 'supabase', 'database'),
  ('Prisma', 'prisma', 'database'),
  ('Python', 'python', 'ai_data'),
  ('Natural Language Processing', 'nlp', 'ai_data'),
  ('TF-IDF', 'tf-idf', 'ai_data'),
  ('Cosine Similarity', 'cosine-similarity', 'ai_data'),
  ('Sentence Transformers', 'sentence-transformers', 'ai_data'),
  ('Power BI', 'power-bi', 'ai_data'),
  ('Looker Studio', 'looker-studio', 'ai_data'),
  ('Figma', 'figma', 'design'),
  ('UI/UX Implementation', 'ui-ux-implementation', 'design'),
  ('Responsive Interfaces', 'responsive-interfaces', 'design'),
  ('Dashboard Design', 'dashboard-design', 'design')
ON CONFLICT (slug) DO NOTHING;
