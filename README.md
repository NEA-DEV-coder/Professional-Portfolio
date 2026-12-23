# Ebuka Augustine — Personal Developer Portfolio

Editorial-style personal developer portfolio and Supabase-backed portfolio CMS built for **Ebuka Augustine**, Frontend Developer & Digital Product Builder based in Nigeria.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Lucide React, Framer Motion
- **Backend & Storage:** Supabase (PostgreSQL, Auth, Row Level Security, Storage)
- **Deployment:** Vercel

## Official Brand Palette

| Role | Color |
| --- | --- |
| Strategic Accent | `#8CCFFF` (Light Blue) |
| Primary Canvas | `#FFFFFF` (White) |
| Primary Ink & Surfaces | `#111111` (Black) |
| Subtle Surface | `#F5F6F7` (Light Grey) |
| Secondary Text | `#666666` (Secondary Grey) |

---

## Local Development

```bash
npm install
cp .env.example .env
npm run dev
```

The portfolio renders immediately using authentic fallback content even before Supabase credentials are added. Connecting Supabase enables dynamic CMS updates, contact message storage, image/CV uploads, and the protected Admin Dashboard.

---

## Supabase Backend Setup

1. Create a new project in [Supabase](https://supabase.com/).
2. Open the **SQL Editor** and run the migrations in order:
   1. `supabase/migrations/001_initial_schema.sql` — Creates all 8 portfolio tables (`profiles`, `projects`, `experiences`, `skills`, `education`, `certifications`, `contact_messages`, `social_links`), `admin_users`, indexes, triggers, and strict Row Level Security policies.
   2. `supabase/migrations/002_storage_setup.sql` — Creates the `portfolio-media` bucket (5 MB limit, image & PDF MIME allowlist) and admin-only write policies.
   3. `supabase/migrations/003_seed_data.sql` — Seeds initial portfolio content without fabricated links or statistics.
   4. `supabase/migrations/004_security_hardening.sql` — Applies fixed `search_path` trigger hardening, table-level `REVOKE`/`GRANT` defense-in-depth, and storage folder allowlist policies.
   5. `supabase/migrations/005_public_read_grants.sql` — Grants explicit public `SELECT` access on the 7 published portfolio tables for `anon` and separates `anon` vs `authenticated` SELECT RLS policies.
   6. `supabase/migrations/006_profile_dedup_and_single_row.sql` — Consolidates any duplicate `profiles` rows (retaining the latest record) and enforces a singleton profile index.
3. In **Authentication → URL Configuration**, add your site URL and `/admin/reset-password` (for example `http://localhost:5173/admin/reset-password` and `https://your-domain.vercel.app/admin/reset-password`) to **Redirect URLs** to enable administrator password reset emails.
4. In **Authentication → Users**, create your administrator email/password user.
5. Authorize that user in `public.admin_users` via the SQL Editor:

```sql
INSERT INTO public.admin_users (user_id, email, role)
SELECT id, email, 'super_admin'
FROM auth.users
WHERE email = 'your-admin-email@example.com'
ON CONFLICT (user_id) DO NOTHING;
```

5. Copy your Project URL and **public anon key** into `.env`:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-key
VITE_SITE_URL=https://your-domain.vercel.app
```

> **Security Note:** Never expose the Supabase `service_role` key in frontend code or `VITE_*` environment variables. All administrative mutations and inbox reads are enforced server-side through PostgreSQL RLS (`public.is_admin()`).

---

## Admin Dashboard

Navigate to `/admin` (or `/admin/login`) to manage:

- **Overview:** Live content metrics and recent contact submissions
- **Projects:** Full CRUD, publish/draft toggle, cover image uploads, tech stacks, live/GitHub URLs, detailed case-study fields
- **Experience:** Work history, roles, dates, and responsibilities
- **Skills:** Categorized skills (`Frontend`, `Backend & Database`, `Tools`)
- **Education & Certifications:** Formal education and manageable verified credentials
- **Contact Messages:** Read/unread workflow, search, reply, and delete confirmation
- **Profile & Social Links:** Hero messaging, bio, portrait photo upload, CV PDF upload, and social links

---

## Production Build & Vercel Deployment

```bash
npm run typecheck
npm run lint
npm run build
```

Deploy directly to Vercel by importing this repository and setting `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_SITE_URL` in **Project Settings → Environment Variables**. `vercel.json` is pre-configured with SPA rewrites, security headers, and immutable asset caching.
