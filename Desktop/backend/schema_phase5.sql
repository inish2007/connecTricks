-- Migration SQL for Phase 5: AI extracted columns on student_profiles

ALTER TABLE public.student_profiles
ADD COLUMN IF NOT EXISTS extracted_skills TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS extracted_education JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS extracted_projects JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS extracted_experience JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS extracted_keywords TEXT[] DEFAULT '{}';
