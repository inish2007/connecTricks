-- Migration SQL for Phase 6: skillbridge_paths table per PRD §4 & §5.3

CREATE TABLE IF NOT EXISTS public.skillbridge_paths (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  target_job TEXT NOT NULL,
  recommended_jobs JSONB DEFAULT '[]'::jsonb,
  course_list JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.skillbridge_paths ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own learning paths" ON public.skillbridge_paths;
CREATE POLICY "Users can manage own learning paths"
  ON public.skillbridge_paths
  FOR ALL
  USING (auth.uid() = user_id);
