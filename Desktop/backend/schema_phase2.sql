-- Migration SQL for Phase 2: Role Profile Tables & RLS Policies

-- 1. student_profiles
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
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. msme_profiles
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

-- 3. worker_profiles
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

-- Enable RLS on all 3 tables
ALTER TABLE public.student_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.msme_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.worker_profiles ENABLE ROW LEVEL SECURITY;

-- student_profiles policies
CREATE POLICY "Student profiles readable by authenticated users" ON public.student_profiles FOR SELECT USING (true);
CREATE POLICY "Users can manage own student profile" ON public.student_profiles FOR ALL USING (auth.uid() = user_id);

-- msme_profiles policies
CREATE POLICY "MSME profiles readable by authenticated users" ON public.msme_profiles FOR SELECT USING (true);
CREATE POLICY "Users can manage own msme profile" ON public.msme_profiles FOR ALL USING (auth.uid() = user_id);

-- worker_profiles policies
CREATE POLICY "Worker profiles readable by authenticated users" ON public.worker_profiles FOR SELECT USING (true);
CREATE POLICY "Users can manage own worker profile" ON public.worker_profiles FOR ALL USING (auth.uid() = user_id);
