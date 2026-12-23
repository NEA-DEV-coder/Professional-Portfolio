-- ============================================================================
-- 003_seed_data.sql
-- Initial authentic portfolio content for Ebuka Augustine
-- Note: Live URLs, repository URLs, and email addresses are left blank as
-- editable placeholders so no fabricated links or statistics are invented.
-- ============================================================================

DO $$
DECLARE
  v_profile_id UUID;
BEGIN
  -- 1. Profile
  INSERT INTO public.profiles (
    full_name,
    professional_title,
    hero_headline,
    hero_subheadline,
    about_heading,
    about_paragraphs,
    location,
    years_experience,
    availability_status,
    is_available,
    avatar_url,
    avatar_alt,
    cv_url,
    contact_email,
    info_strip,
    is_published
  )
  VALUES (
    'Ebuka Augustine',
    'Frontend Developer & Digital Product Builder',
    'Building digital experiences that solve real-world problems.',
    'I''m Ebuka Augustine, a Frontend Developer passionate about building responsive, user-focused web applications with modern technologies. I turn ideas into functional, accessible and visually engaging digital products.',
    'Grounded in computer science, focused on practical craft.',
    ARRAY[
      'With a Higher National Diploma in Computer Science from Crown Polytechnic and over three years of practical frontend development experience, I focus on translating complex product requirements into clear, maintainable web interfaces.',
      'In my day-to-day work building real-world applications, I combine responsive layout engineering, component architecture, and REST API integration with strong UI/UX awareness shaped by my background in graphic design.',
      'I care deeply about accessibility, clean code structure, and dependable performance—building digital products that feel calm, purposeful, and straightforward for the people who use them every day.'
    ],
    'Nigeria',
    '3+ Years',
    'Open to Remote Opportunities',
    true,
    NULL,
    'Portrait of Ebuka Augustine, Frontend Developer',
    NULL,
    NULL,
    '[
      {"label": "Experience", "value": "3+ Years of Experience"},
      {"label": "Core Stack", "value": "React & JavaScript"},
      {"label": "Focus", "value": "Web Application Development"},
      {"label": "Location", "value": "Based in Nigeria"}
    ]'::jsonb,
    true
  )
  RETURNING id INTO v_profile_id;

  -- 2. Experience
  INSERT INTO public.experiences (
    profile_id,
    company,
    role,
    location,
    employment_type,
    start_date,
    end_date,
    is_current,
    summary,
    responsibilities,
    is_published,
    display_order
  )
  VALUES (
    v_profile_id,
    'Softswap Universe Limited',
    'Frontend Developer / Graphic Designer',
    'Nigeria',
    'Full-time',
    'January 2023',
    'Present',
    true,
    'Designing and developing responsive web applications, component libraries, and modern user interfaces while maintaining consistent visual quality across products.',
    ARRAY[
      'Developing responsive web applications using React.',
      'Creating reusable frontend components.',
      'Integrating REST APIs.',
      'Building responsive layouts using Tailwind CSS.',
      'Implementing modern UI designs.',
      'Improving usability and website performance.',
      'Working with Git and GitHub for version control.'
    ],
    true,
    1
  );

  -- 3. Featured Projects (editable URLs intentionally NULL — no fabricated links)
  INSERT INTO public.projects (
    profile_id,
    title,
    slug,
    category,
    short_description,
    full_description,
    problem_statement,
    solution_approach,
    key_features,
    tech_stack,
    role,
    year,
    cover_image_url,
    cover_image_alt,
    live_url,
    github_url,
    is_featured,
    is_published,
    display_order
  )
  VALUES
  (
    v_profile_id,
    'PROPNEST',
    'propnest',
    'Real Estate Technology',
    'A real estate platform designed to simplify property discovery, sales, rentals and shortlet bookings.',
    'PropNest brings property listings for sales, long-term rentals, and shortlet stays into a single structured interface built for clarity and fast filtering across devices.',
    'Searching for verified properties across sales, rentals, and shortlet categories often forces prospective tenants and buyers to navigate fragmented, cluttered listing flows.',
    'Architected a modular React and TypeScript frontend backed by Node.js and Supabase, prioritizing scannable listing layouts, clear filtering workflows, and responsive viewing across desktop and mobile screens.',
    ARRAY[
      'Unified browsing across property sales, rentals, and shortlet bookings',
      'Structured search and category filtering with responsive layouts',
      'Reusable component architecture built with React, TypeScript, and Tailwind CSS',
      'Backend integration with Node.js and Supabase for listing data management'
    ],
    ARRAY['React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'Supabase'],
    'Frontend Developer',
    'Selected Work',
    NULL,
    'PropNest real estate platform interface preview',
    NULL,
    NULL,
    true,
    true,
    1
  ),
  (
    v_profile_id,
    'AKURE HOUSING',
    'akure-housing',
    'Real Estate Web Application',
    'A property discovery platform connecting prospective tenants and buyers with available properties.',
    'Akure Housing streamlines local property discovery by organizing available residential listings into an accessible web experience tailored for tenants and buyers.',
    'Prospective renters and home buyers frequently lack an organized, mobile-friendly directory to compare available properties and review essential listing details.',
    'Built a responsive web application using React and Tailwind CSS connected to an Express.js REST API, focusing on straightforward navigation, clear listing presentation, and reliable mobile usability.',
    ARRAY[
      'Clean property discovery flow for tenants and buyers',
      'Responsive listing cards and property detail views',
      'REST API integration with an Express.js backend',
      'Mobile-first interface designed with Tailwind CSS'
    ],
    ARRAY['React', 'JavaScript', 'Tailwind CSS', 'Express.js'],
    'Frontend Developer',
    'Selected Work',
    NULL,
    'Akure Housing web application interface preview',
    NULL,
    NULL,
    true,
    true,
    2
  ),
  (
    v_profile_id,
    'LINKUP',
    'linkup',
    'Social Networking / Mobile Application',
    'A social networking application designed to connect people through a modern mobile experience.',
    'LinkUp is a cross-platform mobile social networking application crafted with React Native and TypeScript to provide intuitive discovery and seamless everyday interaction.',
    'Delivering a fluid social networking experience on mobile requires consistent navigation patterns, responsive touch feedback, and cleanly typed state management.',
    'Engineered core mobile screens and reusable UI components in React Native with TypeScript, maintaining visual clarity, predictable navigation flows, and type-safe component props.',
    ARRAY[
      'Cross-platform mobile UI engineered with React Native',
      'Type-safe component and navigation architecture in TypeScript',
      'Modern social feed and profile interaction patterns',
      'Focused on touch ergonomics and responsive mobile layouts'
    ],
    ARRAY['React Native', 'TypeScript'],
    'Frontend / Mobile Developer',
    'Selected Work',
    NULL,
    'LinkUp mobile social networking interface preview',
    NULL,
    NULL,
    true,
    true,
    3
  ),
  (
    v_profile_id,
    'E-COMMERCE SHOPPING CART',
    'e-commerce-shopping-cart',
    'E-commerce',
    'A responsive shopping experience featuring product browsing, shopping cart functionality and interactive interfaces.',
    'A clean, responsive e-commerce storefront focused on intuitive product browsing, instant cart state updates, quantity management, and distraction-free checkout review.',
    'Online storefronts often lose shoppers to sluggish cart interactions, unclear pricing summaries, or layouts that break down on smaller viewports.',
    'Implemented a fast React interface styled with Tailwind CSS, providing responsive product grids, predictable cart state management, real-time subtotal calculation, and accessible interactive controls.',
    ARRAY[
      'Responsive product catalog and category browsing',
      'Interactive shopping cart with add, remove, and quantity controls',
      'Real-time item count and order summary calculations',
      'Accessible keyboard-friendly UI across desktop and mobile'
    ],
    ARRAY['React', 'JavaScript', 'Tailwind CSS'],
    'Frontend Developer',
    'Selected Work',
    NULL,
    'E-Commerce Shopping Cart storefront interface preview',
    NULL,
    NULL,
    true,
    true,
    4
  );

  -- 4. Technical Skills
  INSERT INTO public.skills (profile_id, name, category, display_order) VALUES
    (v_profile_id, 'HTML5', 'Frontend', 1),
    (v_profile_id, 'CSS3', 'Frontend', 2),
    (v_profile_id, 'JavaScript', 'Frontend', 3),
    (v_profile_id, 'TypeScript', 'Frontend', 4),
    (v_profile_id, 'React', 'Frontend', 5),
    (v_profile_id, 'Tailwind CSS', 'Frontend', 6),
    (v_profile_id, 'Node.js', 'Backend & Database', 1),
    (v_profile_id, 'Express.js', 'Backend & Database', 2),
    (v_profile_id, 'Supabase', 'Backend & Database', 3),
    (v_profile_id, 'PostgreSQL', 'Backend & Database', 4),
    (v_profile_id, 'REST API Integration', 'Backend & Database', 5),
    (v_profile_id, 'Git', 'Tools', 1),
    (v_profile_id, 'GitHub', 'Tools', 2),
    (v_profile_id, 'Visual Studio Code', 'Tools', 3),
    (v_profile_id, 'Figma', 'Tools', 4),
    (v_profile_id, 'Adobe Photoshop', 'Tools', 5),
    (v_profile_id, 'CorelDRAW', 'Tools', 6);

  -- 5. Education
  INSERT INTO public.education (
    profile_id,
    degree,
    institution,
    location,
    graduation_date,
    description,
    is_published,
    display_order
  )
  VALUES (
    v_profile_id,
    'Higher National Diploma in Computer Science',
    'Crown Polytechnic, Ado-Ekiti, Nigeria',
    'Ado-Ekiti, Nigeria',
    'September 2022',
    'Foundational training in computer science, software development principles, database systems, and algorithmic problem solving.',
    true,
    1
  );

  -- 6. Social Links (editable placeholders — update via Admin Dashboard)
  INSERT INTO public.social_links (profile_id, platform, label, url, is_published, display_order) VALUES
    (v_profile_id, 'linkedin', 'LinkedIn', '', true, 1),
    (v_profile_id, 'github', 'GitHub', '', true, 2),
    (v_profile_id, 'email', 'Email', '', true, 3);
END $$;

-- ============================================================================
-- HOW TO GRANT ADMIN ACCESS AFTER CREATING YOUR AUTH USER IN SUPABASE:
-- Run this in the Supabase SQL Editor (replace with your auth user's email):
--
-- INSERT INTO public.admin_users (user_id, email, role)
-- SELECT id, email, 'super_admin'
-- FROM auth.users
-- WHERE email = 'your-admin-email@example.com'
-- ON CONFLICT (user_id) DO NOTHING;
-- ============================================================================
