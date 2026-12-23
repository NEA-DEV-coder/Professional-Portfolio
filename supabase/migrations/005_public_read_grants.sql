-- ============================================================================
-- 005_public_read_grants.sql
-- Restore explicit public SELECT grants for anonymous visitors on published
-- portfolio tables and separate anon vs authenticated SELECT RLS policies.
-- ============================================================================

-- 1. Ensure schema usage for public & authenticated API roles
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- 2. Explicit read-only table grants for `anon` on the 7 public portfolio tables
REVOKE ALL ON TABLE
  public.profiles,
  public.projects,
  public.experiences,
  public.skills,
  public.education,
  public.certifications,
  public.social_links
FROM anon;

GRANT SELECT ON TABLE
  public.profiles,
  public.projects,
  public.experiences,
  public.skills,
  public.education,
  public.certifications,
  public.social_links
TO anon;

-- 3. Explicit table grants for `authenticated` (strictly governed by RLS policies)
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.profiles,
  public.projects,
  public.experiences,
  public.skills,
  public.education,
  public.certifications,
  public.social_links
TO authenticated;

-- 4. Keep contact_messages write-only for anon and admin-only readable via RLS
REVOKE ALL ON TABLE public.contact_messages FROM anon;
GRANT INSERT ON TABLE public.contact_messages TO anon;

REVOKE ALL ON TABLE public.contact_messages FROM authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.contact_messages TO authenticated;

-- 5. Keep admin_users completely inaccessible to anon and read-own-row-only for authenticated
REVOKE ALL ON TABLE public.admin_users FROM anon;
REVOKE ALL ON TABLE public.admin_users FROM authenticated;
GRANT SELECT ON TABLE public.admin_users TO authenticated;

-- 6. Separate anon and authenticated SELECT policies so anon never calls public.is_admin()

-- profiles
DROP POLICY IF EXISTS "Public can read published profile" ON public.profiles;
DROP POLICY IF EXISTS "Anon can read published profiles" ON public.profiles;
DROP POLICY IF EXISTS "Authenticated can read published profiles or admin all" ON public.profiles;

CREATE POLICY "Anon can read published profiles"
  ON public.profiles FOR SELECT
  TO anon
  USING (is_published = true);

CREATE POLICY "Authenticated can read published profiles or admin all"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (is_published = true OR public.is_admin());

-- projects
DROP POLICY IF EXISTS "Public can read published projects" ON public.projects;
DROP POLICY IF EXISTS "Anon can read published projects" ON public.projects;
DROP POLICY IF EXISTS "Authenticated can read published projects or admin all" ON public.projects;

CREATE POLICY "Anon can read published projects"
  ON public.projects FOR SELECT
  TO anon
  USING (is_published = true);

CREATE POLICY "Authenticated can read published projects or admin all"
  ON public.projects FOR SELECT
  TO authenticated
  USING (is_published = true OR public.is_admin());

-- experiences
DROP POLICY IF EXISTS "Public can read published experiences" ON public.experiences;
DROP POLICY IF EXISTS "Anon can read published experiences" ON public.experiences;
DROP POLICY IF EXISTS "Authenticated can read published experiences or admin all" ON public.experiences;

CREATE POLICY "Anon can read published experiences"
  ON public.experiences FOR SELECT
  TO anon
  USING (is_published = true);

CREATE POLICY "Authenticated can read published experiences or admin all"
  ON public.experiences FOR SELECT
  TO authenticated
  USING (is_published = true OR public.is_admin());

-- skills
DROP POLICY IF EXISTS "Public can read published skills" ON public.skills;
DROP POLICY IF EXISTS "Anon can read published skills" ON public.skills;
DROP POLICY IF EXISTS "Authenticated can read published skills or admin all" ON public.skills;

CREATE POLICY "Anon can read published skills"
  ON public.skills FOR SELECT
  TO anon
  USING (is_published = true);

CREATE POLICY "Authenticated can read published skills or admin all"
  ON public.skills FOR SELECT
  TO authenticated
  USING (is_published = true OR public.is_admin());

-- education
DROP POLICY IF EXISTS "Public can read published education" ON public.education;
DROP POLICY IF EXISTS "Anon can read published education" ON public.education;
DROP POLICY IF EXISTS "Authenticated can read published education or admin all" ON public.education;

CREATE POLICY "Anon can read published education"
  ON public.education FOR SELECT
  TO anon
  USING (is_published = true);

CREATE POLICY "Authenticated can read published education or admin all"
  ON public.education FOR SELECT
  TO authenticated
  USING (is_published = true OR public.is_admin());

-- certifications
DROP POLICY IF EXISTS "Public can read published certifications" ON public.certifications;
DROP POLICY IF EXISTS "Anon can read published certifications" ON public.certifications;
DROP POLICY IF EXISTS "Authenticated can read published certifications or admin all" ON public.certifications;

CREATE POLICY "Anon can read published certifications"
  ON public.certifications FOR SELECT
  TO anon
  USING (is_published = true);

CREATE POLICY "Authenticated can read published certifications or admin all"
  ON public.certifications FOR SELECT
  TO authenticated
  USING (is_published = true OR public.is_admin());

-- social_links
DROP POLICY IF EXISTS "Public can read published social links" ON public.social_links;
DROP POLICY IF EXISTS "Anon can read published social links" ON public.social_links;
DROP POLICY IF EXISTS "Authenticated can read published social links or admin all" ON public.social_links;

CREATE POLICY "Anon can read published social links"
  ON public.social_links FOR SELECT
  TO anon
  USING (is_published = true);

CREATE POLICY "Authenticated can read published social links or admin all"
  ON public.social_links FOR SELECT
  TO authenticated
  USING (is_published = true OR public.is_admin());

-- 7. Restrict public.is_admin() execution to authenticated role only
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;