-- Migration SQL for Phase 4: matches table and seed data

CREATE TABLE IF NOT EXISTS public.matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  searcher_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  target_id UUID NOT NULL,
  target_type TEXT CHECK (target_type IN ('project', 'student', 'worker')),
  score NUMERIC(5,2) NOT NULL,
  score_breakdown JSONB DEFAULT '{}'::jsonb,
  query_text TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own matches" ON public.matches FOR SELECT USING (auth.uid() = searcher_id);
CREATE POLICY "Users can insert matches" ON public.matches FOR INSERT WITH CHECK (auth.uid() = searcher_id);
