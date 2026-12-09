-- ============================================================================
-- TELEGRAM SUPERBOT EXTENSIONS: Finance Goals, Recurring Bills, Daily Priorities
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.finance_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  target_amount NUMERIC(14, 2) NOT NULL CHECK (target_amount > 0),
  current_amount NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (current_amount >= 0),
  currency TEXT NOT NULL DEFAULT 'IDR',
  deadline TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (profile_id, slug)
);

CREATE TABLE IF NOT EXISTS public.finance_bills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  amount NUMERIC(14, 2) NOT NULL CHECK (amount > 0),
  currency TEXT NOT NULL DEFAULT 'IDR',
  category TEXT NOT NULL DEFAULT 'bills',
  due_day INTEGER NOT NULL CHECK (due_day >= 1 AND due_day <= 31),
  last_paid_ym TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (profile_id, slug)
);

CREATE TABLE IF NOT EXISTS public.daily_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  task_date TEXT NOT NULL,
  title TEXT NOT NULL,
  is_done BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_finance_goals_profile ON public.finance_goals(profile_id);
CREATE INDEX IF NOT EXISTS idx_finance_bills_profile_due ON public.finance_bills(profile_id, due_day);
CREATE INDEX IF NOT EXISTS idx_daily_tasks_profile_date ON public.daily_tasks(profile_id, task_date);

DROP TRIGGER IF EXISTS trg_finance_goals_updated_at ON public.finance_goals;
CREATE TRIGGER trg_finance_goals_updated_at
  BEFORE UPDATE ON public.finance_goals
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_finance_bills_updated_at ON public.finance_bills;
CREATE TRIGGER trg_finance_bills_updated_at
  BEFORE UPDATE ON public.finance_bills
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_daily_tasks_updated_at ON public.daily_tasks;
CREATE TRIGGER trg_daily_tasks_updated_at
  BEFORE UPDATE ON public.daily_tasks
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.finance_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.finance_bills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owner manage finance_goals" ON public.finance_goals
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = profile_id AND p.user_id = (SELECT auth.uid()))
  );

CREATE POLICY "Owner manage finance_bills" ON public.finance_bills
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = profile_id AND p.user_id = (SELECT auth.uid()))
  );

CREATE POLICY "Owner manage daily_tasks" ON public.daily_tasks
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = profile_id AND p.user_id = (SELECT auth.uid()))
  );
