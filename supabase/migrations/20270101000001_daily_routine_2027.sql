-- ============================================================================
-- 2027 1-YEAR DAILY ROUTINE CHALLENGE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.routine_habits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'health' CHECK (category IN ('worship', 'fitness', 'health', 'growth', 'mindfulness')),
  target_label TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 100,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (profile_id, slug)
);

CREATE TABLE IF NOT EXISTS public.routine_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  habit_id UUID NOT NULL REFERENCES public.routine_habits(id) ON DELETE CASCADE,
  log_date TEXT NOT NULL,
  is_done BOOLEAN NOT NULL DEFAULT TRUE,
  note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (habit_id, log_date)
);

CREATE INDEX IF NOT EXISTS idx_routine_habits_profile_active
  ON public.routine_habits(profile_id, is_active, sort_order);

CREATE INDEX IF NOT EXISTS idx_routine_logs_profile_date
  ON public.routine_logs(profile_id, log_date DESC);

DROP TRIGGER IF EXISTS trg_routine_habits_updated_at ON public.routine_habits;
CREATE TRIGGER trg_routine_habits_updated_at
  BEFORE UPDATE ON public.routine_habits
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_routine_logs_updated_at ON public.routine_logs;
CREATE TRIGGER trg_routine_logs_updated_at
  BEFORE UPDATE ON public.routine_logs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.routine_habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.routine_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owner manage routine_habits" ON public.routine_habits
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = profile_id AND p.user_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "Owner manage routine_logs" ON public.routine_logs
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = profile_id AND p.user_id = (SELECT auth.uid())
    )
  );
