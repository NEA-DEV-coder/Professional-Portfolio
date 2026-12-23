export type SkillCategory = 'Frontend' | 'Backend & Database' | 'Tools';

export interface InfoStripItem {
  label: string;
  value: string;
}

export interface Profile {
  id: string;
  full_name: string;
  professional_title: string;
  hero_headline: string;
  hero_subheadline: string;
  about_heading: string;
  about_paragraphs: string[];
  location: string;
  years_experience: string;
  availability_status: string;
  is_available: boolean;
  avatar_url: string | null;
  avatar_alt: string | null;
  cv_url: string | null;
  contact_email: string | null;
  info_strip: InfoStripItem[];
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Project {
  id: string;
  profile_id: string | null;
  title: string;
  slug: string;
  category: string;
  short_description: string;
  full_description: string;
  problem_statement: string;
  solution_approach: string;
  key_features: string[];
  tech_stack: string[];
  role: string;
  year: string;
  cover_image_url: string | null;
  cover_image_alt: string | null;
  gallery_images: string[];
  live_url: string | null;
  github_url: string | null;
  is_featured: boolean;
  is_published: boolean;
  display_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface Experience {
  id: string;
  profile_id: string | null;
  company: string;
  role: string;
  location: string;
  employment_type: string;
  start_date: string;
  end_date: string | null;
  is_current: boolean;
  summary: string;
  responsibilities: string[];
  is_published: boolean;
  display_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface Skill {
  id: string;
  profile_id: string | null;
  name: string;
  category: SkillCategory;
  proficiency: string;
  is_published: boolean;
  display_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface EducationItem {
  id: string;
  profile_id: string | null;
  degree: string;
  institution: string;
  location: string;
  graduation_date: string;
  description: string;
  is_published: boolean;
  display_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface Certification {
  id: string;
  profile_id: string | null;
  title: string;
  issuer: string;
  issue_date: string;
  credential_id: string | null;
  credential_url: string | null;
  image_url: string | null;
  is_published: boolean;
  display_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface ContactMessage {
  id: string;
  full_name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  is_archived: boolean;
  created_at: string;
}

export interface SocialLink {
  id: string;
  profile_id: string | null;
  platform: string;
  label: string;
  url: string;
  is_published: boolean;
  display_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface PortfolioData {
  profile: Profile;
  projects: Project[];
  experiences: Experience[];
  skills: Skill[];
  education: EducationItem[];
  certifications: Certification[];
  socialLinks: SocialLink[];
  source: 'supabase' | 'fallback';
}
