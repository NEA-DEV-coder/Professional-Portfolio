-- ============================================================================
-- 006_profile_dedup_and_single_row.sql
-- Consolidate any duplicate rows in public.profiles (retaining the most
-- recently updated record, preserving uploaded avatar/CV URLs) and enforce
-- single-profile integrity so updates never create competing profile rows.
-- ============================================================================

DO $$
DECLARE
  v_keep_id UUID;
BEGIN
  SELECT id
  INTO v_keep_id
  FROM public.profiles
  ORDER BY updated_at DESC, created_at DESC
  LIMIT 1;

  IF v_keep_id IS NOT NULL THEN
    -- Re-link all child tables to the retained profile row
    UPDATE public.projects SET profile_id = v_keep_id WHERE profile_id IS DISTINCT FROM v_keep_id;
    UPDATE public.experiences SET profile_id = v_keep_id WHERE profile_id IS DISTINCT FROM v_keep_id;
    UPDATE public.skills SET profile_id = v_keep_id WHERE profile_id IS DISTINCT FROM v_keep_id;
    UPDATE public.education SET profile_id = v_keep_id WHERE profile_id IS DISTINCT FROM v_keep_id;
    UPDATE public.certifications SET profile_id = v_keep_id WHERE profile_id IS DISTINCT FROM v_keep_id;
    UPDATE public.social_links SET profile_id = v_keep_id WHERE profile_id IS DISTINCT FROM v_keep_id;

    -- Remove obsolete duplicate profile rows
    DELETE FROM public.profiles WHERE id <> v_keep_id;
  END IF;
END $$;

-- Prevent duplicate profile rows from ever being inserted in the future
CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_singleton
  ON public.profiles ((true));
