-- ============================================================================
-- 004_security_hardening.sql
-- Production Security Hardening (additive migration — preserves 001..003)
-- ============================================================================

-- 1. Harden trigger function with fixed search_path (prevents search_path hijacking)
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 2. Short-circuit is_admin() when auth.uid() is NULL (anon requests)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = auth.uid()
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

-- 3. Defense-in-depth table-level privilege hardening alongside RLS
-- Anonymous users must never have any privilege on admin_users
REVOKE ALL ON TABLE public.admin_users FROM anon;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.admin_users FROM authenticated;
GRANT SELECT ON TABLE public.admin_users TO authenticated;

-- Anonymous users may ONLY INSERT into contact_messages (never SELECT/UPDATE/DELETE)
REVOKE ALL ON TABLE public.contact_messages FROM anon;
GRANT INSERT ON TABLE public.contact_messages TO anon;

-- Anonymous users may ONLY SELECT published rows from portfolio content tables
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE
  public.profiles,
  public.projects,
  public.experiences,
  public.skills,
  public.education,
  public.certifications,
  public.social_links
FROM anon;

-- 4. Enforce allowed folder prefixes inside the portfolio-media storage bucket
DROP POLICY IF EXISTS "Admins can upload portfolio media" ON storage.objects;
CREATE POLICY "Admins can upload portfolio media"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'portfolio-media'
    AND public.is_admin()
    AND (storage.foldername(name))[1] IN ('avatars', 'projects', 'certifications', 'documents')
  );

DROP POLICY IF EXISTS "Admins can update portfolio media" ON storage.objects;
CREATE POLICY "Admins can update portfolio media"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'portfolio-media'
    AND public.is_admin()
    AND (storage.foldername(name))[1] IN ('avatars', 'projects', 'certifications', 'documents')
  )
  WITH CHECK (
    bucket_id = 'portfolio-media'
    AND public.is_admin()
    AND (storage.foldername(name))[1] IN ('avatars', 'projects', 'certifications', 'documents')
  );

DROP POLICY IF EXISTS "Admins can delete portfolio media" ON storage.objects;
CREATE POLICY "Admins can delete portfolio media"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'portfolio-media'
    AND public.is_admin()
    AND (storage.foldername(name))[1] IN ('avatars', 'projects', 'certifications', 'documents')
  );
