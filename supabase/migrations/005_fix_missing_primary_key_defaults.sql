-- ============================================================================
-- 005_fix_missing_primary_key_defaults.sql
-- Guarantee UUID primary key defaults (gen_random_uuid()) on all portfolio
-- tables safely without modifying column types, constraints, RLS, or data.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

ALTER TABLE public.profiles
  ALTER COLUMN id SET DEFAULT gen_random_uuid();

ALTER TABLE public.projects
  ALTER COLUMN id SET DEFAULT gen_random_uuid();

ALTER TABLE public.experiences
  ALTER COLUMN id SET DEFAULT gen_random_uuid();

ALTER TABLE public.skills
  ALTER COLUMN id SET DEFAULT gen_random_uuid();

ALTER TABLE public.education
  ALTER COLUMN id SET DEFAULT gen_random_uuid();

ALTER TABLE public.certifications
  ALTER COLUMN id SET DEFAULT gen_random_uuid();

ALTER TABLE public.contact_messages
  ALTER COLUMN id SET DEFAULT gen_random_uuid();

ALTER TABLE public.social_links
  ALTER COLUMN id SET DEFAULT gen_random_uuid();
