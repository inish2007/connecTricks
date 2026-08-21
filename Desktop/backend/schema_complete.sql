-- =========================================================
-- SkillBridge / ConnecTricks Complete Unified Schema & RLS
-- Source of truth: SkillBridge_PRD.md & Phases 1-7
-- =========================================================

-- 1. users table
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT CHECK (role IN ('student', 'msme', 'worker')),
  proof_url TEXT,
  proof_status TEXT DEFAULT 'pending' CHECK (proof_status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own profile" ON public.users;
CREATE POLICY "Users can view their own profile" ON public.users FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.users;
CREATE POLICY "Users can insert their own profile" ON public.users FOR INSERT WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.users;
CREATE POLICY "Users can update their own profile" ON public.users FOR UPDATE USING (auth.uid() = id);


-- 2. student_profiles table
CREATE TABLE IF NOT EXISTS public.student_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  university TEXT,
  major TEXT,
  graduation_year TEXT,
  skills TEXT[] DEFAULT '{}',
  bio TEXT,
  resume_url TEXT,
  extracted_skills TEXT[] DEFAULT '{}',
  extracted_education JSONB DEFAULT '[]'::jsonb,
  extracted_projects JSONB DEFAULT '[]'::jsonb,
  extracted_experience JSONB DEFAULT '[]'::jsonb,
  extracted_keywords TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.student_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Student profiles readable by authenticated users" ON public.student_profiles;
CREATE POLICY "Student profiles readable by authenticated users" ON public.student_profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can manage own student profile" ON public.student_profiles;
CREATE POLICY "Users can manage own student profile" ON public.student_profiles FOR ALL USING (auth.uid() = user_id);


-- 3. msme_profiles table
CREATE TABLE IF NOT EXISTS public.msme_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  company_name TEXT NOT NULL,
  industry_domain TEXT NOT NULL,
  contact_person TEXT,
  website_url TEXT,
  location TEXT,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.msme_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "MSME profiles readable by authenticated users" ON public.msme_profiles;
CREATE POLICY "MSME profiles readable by authenticated users" ON public.msme_profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can manage own msme profile" ON public.msme_profiles FOR ALL USING (auth.uid() = user_id);


-- 4. worker_profiles table
CREATE TABLE IF NOT EXISTS public.worker_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  trade_specialty TEXT NOT NULL,
  experience_years INTEGER,
  workshop_name TEXT,
  location TEXT,
  skills TEXT[] DEFAULT '{}',
  daily_rate INTEGER,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.worker_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Worker profiles readable by authenticated users" ON public.worker_profiles;
CREATE POLICY "Worker profiles readable by authenticated users" ON public.worker_profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can manage own worker profile" ON public.worker_profiles FOR ALL USING (auth.uid() = user_id);


-- 5. projects table
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  client_name TEXT NOT NULL,
  client_verified BOOLEAN DEFAULT true,
  match_score TEXT DEFAULT '94%',
  budget TEXT NOT NULL,
  timeline TEXT NOT NULL,
  student_skill TEXT NOT NULL,
  trade_skill TEXT NOT NULL,
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'assigned', 'completed')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Projects readable by all authenticated users" ON public.projects;
CREATE POLICY "Projects readable by all authenticated users" ON public.projects FOR SELECT USING (true);

DROP POLICY IF EXISTS "Projects insertable by authenticated users" ON public.projects;
CREATE POLICY "Projects insertable by authenticated users" ON public.projects FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Projects updatable by authenticated users" ON public.projects;
CREATE POLICY "Projects updatable by authenticated users" ON public.projects FOR UPDATE USING (true);


-- 6. matches table
CREATE TABLE IF NOT EXISTS public.matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  searcher_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  target_id TEXT NOT NULL,
  target_type TEXT CHECK (target_type IN ('project', 'student', 'worker')),
  score NUMERIC(5,2) NOT NULL,
  score_breakdown JSONB DEFAULT '{}'::jsonb,
  query_text TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own matches" ON public.matches;
CREATE POLICY "Users can view their own matches" ON public.matches FOR SELECT USING (auth.uid() = searcher_id);

DROP POLICY IF EXISTS "Users can insert matches" ON public.matches;
CREATE POLICY "Users can insert matches" ON public.matches FOR INSERT WITH CHECK (auth.uid() = searcher_id);


-- 7. skillbridge_paths table
CREATE TABLE IF NOT EXISTS public.skillbridge_paths (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  target_job TEXT NOT NULL,
  recommended_jobs JSONB DEFAULT '[]'::jsonb,
  learning_path JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.skillbridge_paths ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own learning paths" ON public.skillbridge_paths;
CREATE POLICY "Users can manage own learning paths" ON public.skillbridge_paths FOR ALL USING (auth.uid() = user_id);
