import type { PortfolioData } from '@/types/portfolio';

/**
 * Authentic fallback portfolio data matching 003_seed_data.sql.
 * Rendered seamlessly if Supabase environment variables have not yet been configured
 * or if the database has not been seeded yet.
 * No live URLs, repository links, statistics, or testimonials are fabricated.
 */
export const DEFAULT_PORTFOLIO_DATA: PortfolioData = {
  source: 'fallback',
  profile: {
    id: 'default-profile',
    full_name: 'Ebuka Augustine',
    professional_title: 'Frontend Developer & Digital Product Builder',
    hero_headline: 'Building digital experiences that solve real-world problems.',
    hero_subheadline:
      "I'm Ebuka Augustine, a Frontend Developer passionate about building responsive, user-focused web applications with modern technologies. I turn ideas into functional, accessible and visually engaging digital products.",
    about_heading: 'Grounded in computer science, focused on practical craft.',
    about_paragraphs: [
      'With a Higher National Diploma in Computer Science from Crown Polytechnic and over three years of practical frontend development experience, I focus on translating complex product requirements into clear, maintainable web interfaces.',
      'In my day-to-day work building real-world applications, I combine responsive layout engineering, component architecture, and REST API integration with strong UI/UX awareness shaped by my background in graphic design.',
      'I care deeply about accessibility, clean code structure, and dependable performance—building digital products that feel calm, purposeful, and straightforward for the people who use them every day.',
    ],
    location: 'Nigeria',
    years_experience: '3+ Years',
    availability_status: 'Open to Remote Opportunities',
    is_available: true,
    avatar_url: null,
    avatar_alt: 'Portrait placeholder for Ebuka Augustine, Frontend Developer',
    cv_url: null,
    contact_email: null,
    info_strip: [
      { label: 'Experience', value: '3+ Years of Experience' },
      { label: 'Core Stack', value: 'React & JavaScript' },
      { label: 'Focus', value: 'Web Application Development' },
      { label: 'Location', value: 'Based in Nigeria' },
    ],
    is_published: true,
  },
  experiences: [
    {
      id: 'exp-softswap',
      profile_id: 'default-profile',
      company: 'Softswap Universe Limited',
      role: 'Frontend Developer / Graphic Designer',
      location: 'Nigeria',
      employment_type: 'Full-time',
      start_date: 'January 2023',
      end_date: 'Present',
      is_current: true,
      summary:
        'Designing and developing responsive web applications, reusable component systems, and modern user interfaces while maintaining consistent visual craft across digital products.',
      responsibilities: [
        'Developing responsive web applications using React.',
        'Creating reusable frontend components.',
        'Integrating REST APIs.',
        'Building responsive layouts using Tailwind CSS.',
        'Implementing modern UI designs.',
        'Improving usability and website performance.',
        'Working with Git and GitHub for version control.',
      ],
      is_published: true,
      display_order: 1,
    },
  ],
  projects: [
    {
      id: 'proj-propnest',
      profile_id: 'default-profile',
      title: 'PROPNEST',
      slug: 'propnest',
      category: 'Real Estate Technology',
      short_description:
        'A real estate platform designed to simplify property discovery, sales, rentals and shortlet bookings.',
      full_description:
        'PropNest brings property listings for sales, long-term rentals, and shortlet stays into a single structured interface built for clarity and fast filtering across devices.',
      problem_statement:
        'Searching for verified properties across sales, rentals, and shortlet categories often forces prospective tenants and buyers to navigate fragmented, cluttered listing flows.',
      solution_approach:
        'Architected a modular React and TypeScript frontend backed by Node.js and Supabase, prioritizing scannable listing layouts, clear filtering workflows, and responsive viewing across desktop and mobile screens.',
      key_features: [
        'Unified browsing across property sales, rentals, and shortlet bookings',
        'Structured search and category filtering with responsive layouts',
        'Reusable component architecture built with React, TypeScript, and Tailwind CSS',
        'Backend integration with Node.js and Supabase for listing data management',
      ],
      tech_stack: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'Supabase'],
      role: 'Frontend Developer',
      year: 'Selected Work',
      cover_image_url: null,
      cover_image_alt: 'PropNest real estate technology platform preview',
      gallery_images: [],
      live_url: null,
      github_url: null,
      is_featured: true,
      is_published: true,
      display_order: 1,
    },
    {
      id: 'proj-akure-housing',
      profile_id: 'default-profile',
      title: 'AKURE HOUSING',
      slug: 'akure-housing',
      category: 'Real Estate Web Application',
      short_description:
        'A property discovery platform connecting prospective tenants and buyers with available properties.',
      full_description:
        'Akure Housing streamlines local property discovery by organizing available residential listings into an accessible web experience tailored for tenants and buyers.',
      problem_statement:
        'Prospective renters and home buyers frequently lack an organized, mobile-friendly directory to compare available properties and review essential listing details.',
      solution_approach:
        'Built a responsive web application using React and Tailwind CSS connected to an Express.js REST API, focusing on straightforward navigation, clear listing presentation, and reliable mobile usability.',
      key_features: [
        'Clean property discovery flow for tenants and buyers',
        'Responsive listing cards and property detail views',
        'REST API integration with an Express.js backend',
        'Mobile-first interface designed with Tailwind CSS',
      ],
      tech_stack: ['React', 'JavaScript', 'Tailwind CSS', 'Express.js'],
      role: 'Frontend Developer',
      year: 'Selected Work',
      cover_image_url: null,
      cover_image_alt: 'Akure Housing real estate web application preview',
      gallery_images: [],
      live_url: null,
      github_url: null,
      is_featured: true,
      is_published: true,
      display_order: 2,
    },
    {
      id: 'proj-linkup',
      profile_id: 'default-profile',
      title: 'LINKUP',
      slug: 'linkup',
      category: 'Social Networking / Mobile Application',
      short_description:
        'A social networking application designed to connect people through a modern mobile experience.',
      full_description:
        'LinkUp is a cross-platform mobile social networking application crafted with React Native and TypeScript to provide intuitive discovery and seamless everyday interaction.',
      problem_statement:
        'Delivering a fluid social networking experience on mobile requires consistent navigation patterns, responsive touch feedback, and cleanly typed state management.',
      solution_approach:
        'Engineered core mobile screens and reusable UI components in React Native with TypeScript, maintaining visual clarity, predictable navigation flows, and type-safe component props.',
      key_features: [
        'Cross-platform mobile UI engineered with React Native',
        'Type-safe component and navigation architecture in TypeScript',
        'Modern social feed and profile interaction patterns',
        'Focused on touch ergonomics and responsive mobile layouts',
      ],
      tech_stack: ['React Native', 'TypeScript'],
      role: 'Frontend / Mobile Developer',
      year: 'Selected Work',
      cover_image_url: null,
      cover_image_alt: 'LinkUp mobile social networking application preview',
      gallery_images: [],
      live_url: null,
      github_url: null,
      is_featured: true,
      is_published: true,
      display_order: 3,
    },
    {
      id: 'proj-ecommerce-cart',
      profile_id: 'default-profile',
      title: 'E-COMMERCE SHOPPING CART',
      slug: 'e-commerce-shopping-cart',
      category: 'E-commerce',
      short_description:
        'A responsive shopping experience featuring product browsing, shopping cart functionality and interactive interfaces.',
      full_description:
        'A clean, responsive e-commerce storefront focused on intuitive product browsing, instant cart state updates, quantity management, and distraction-free checkout review.',
      problem_statement:
        'Online storefronts often lose shoppers to sluggish cart interactions, unclear pricing summaries, or layouts that break down on smaller viewports.',
      solution_approach:
        'Implemented a fast React interface styled with Tailwind CSS, providing responsive product grids, predictable cart state management, real-time subtotal calculation, and accessible interactive controls.',
      key_features: [
        'Responsive product catalog and category browsing',
        'Interactive shopping cart with add, remove, and quantity controls',
        'Real-time item count and order summary calculations',
        'Accessible keyboard-friendly UI across desktop and mobile',
      ],
      tech_stack: ['React', 'JavaScript', 'Tailwind CSS'],
      role: 'Frontend Developer',
      year: 'Selected Work',
      cover_image_url: null,
      cover_image_alt: 'E-Commerce Shopping Cart storefront preview',
      gallery_images: [],
      live_url: null,
      github_url: null,
      is_featured: true,
      is_published: true,
      display_order: 4,
    },
  ],
  skills: [
    { id: 'sk-1', profile_id: 'default-profile', name: 'HTML5', category: 'Frontend', proficiency: 'Core', is_published: true, display_order: 1 },
    { id: 'sk-2', profile_id: 'default-profile', name: 'CSS3', category: 'Frontend', proficiency: 'Core', is_published: true, display_order: 2 },
    { id: 'sk-3', profile_id: 'default-profile', name: 'JavaScript', category: 'Frontend', proficiency: 'Core', is_published: true, display_order: 3 },
    { id: 'sk-4', profile_id: 'default-profile', name: 'TypeScript', category: 'Frontend', proficiency: 'Core', is_published: true, display_order: 4 },
    { id: 'sk-5', profile_id: 'default-profile', name: 'React', category: 'Frontend', proficiency: 'Core', is_published: true, display_order: 5 },
    { id: 'sk-6', profile_id: 'default-profile', name: 'Tailwind CSS', category: 'Frontend', proficiency: 'Core', is_published: true, display_order: 6 },
    { id: 'sk-7', profile_id: 'default-profile', name: 'Node.js', category: 'Backend & Database', proficiency: 'Working', is_published: true, display_order: 1 },
    { id: 'sk-8', profile_id: 'default-profile', name: 'Express.js', category: 'Backend & Database', proficiency: 'Working', is_published: true, display_order: 2 },
    { id: 'sk-9', profile_id: 'default-profile', name: 'Supabase', category: 'Backend & Database', proficiency: 'Working', is_published: true, display_order: 3 },
    { id: 'sk-10', profile_id: 'default-profile', name: 'PostgreSQL', category: 'Backend & Database', proficiency: 'Working', is_published: true, display_order: 4 },
    { id: 'sk-11', profile_id: 'default-profile', name: 'REST API Integration', category: 'Backend & Database', proficiency: 'Core', is_published: true, display_order: 5 },
    { id: 'sk-12', profile_id: 'default-profile', name: 'Git', category: 'Tools', proficiency: 'Daily', is_published: true, display_order: 1 },
    { id: 'sk-13', profile_id: 'default-profile', name: 'GitHub', category: 'Tools', proficiency: 'Daily', is_published: true, display_order: 2 },
    { id: 'sk-14', profile_id: 'default-profile', name: 'Visual Studio Code', category: 'Tools', proficiency: 'Daily', is_published: true, display_order: 3 },
    { id: 'sk-15', profile_id: 'default-profile', name: 'Figma', category: 'Tools', proficiency: 'Daily', is_published: true, display_order: 4 },
    { id: 'sk-16', profile_id: 'default-profile', name: 'Adobe Photoshop', category: 'Tools', proficiency: 'Design', is_published: true, display_order: 5 },
    { id: 'sk-17', profile_id: 'default-profile', name: 'CorelDRAW', category: 'Tools', proficiency: 'Design', is_published: true, display_order: 6 },
  ],
  education: [
    {
      id: 'edu-crown',
      profile_id: 'default-profile',
      degree: 'Higher National Diploma in Computer Science',
      institution: 'Crown Polytechnic, Ado-Ekiti, Nigeria',
      location: 'Ado-Ekiti, Nigeria',
      graduation_date: 'September 2022',
      description:
        'Foundational training in computer science, software development principles, database systems, and algorithmic problem solving.',
      is_published: true,
      display_order: 1,
    },
  ],
  certifications: [],
  socialLinks: [
    { id: 'soc-linkedin', profile_id: 'default-profile', platform: 'linkedin', label: 'LinkedIn', url: '', is_published: true, display_order: 1 },
    { id: 'soc-github', profile_id: 'default-profile', platform: 'github', label: 'GitHub', url: '', is_published: true, display_order: 2 },
    { id: 'soc-email', profile_id: 'default-profile', platform: 'email', label: 'Email', url: '', is_published: true, display_order: 3 },
  ],
};
