import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { HeroSection } from '@/components/sections/HeroSection';
import { AboutSection } from '@/components/sections/AboutSection';
import { ExperienceSection } from '@/components/sections/ExperienceSection';
import { ProjectsSection } from '@/components/sections/ProjectsSection';
import { SkillsSection } from '@/components/sections/SkillsSection';
import { EducationSection } from '@/components/sections/EducationSection';
import { ContactSection } from '@/components/sections/ContactSection';
import { usePortfolio } from '@/context/usePortfolio';
import { usePageMeta, usePersonStructuredData } from '@/lib/seo';

export function HomePage() {
  const { data, error, isLoading, refresh } = usePortfolio();
  const location = useLocation();

  usePageMeta({
    title: `${data.profile.full_name} — Frontend Developer | React & JavaScript Developer`,
    description: `${data.profile.full_name} is a Frontend Developer based in ${data.profile.location} with ${data.profile.years_experience} of experience as a React, JavaScript, and Tailwind CSS Developer building responsive, accessible web applications.`,
    path: '/',
    image: data.profile.avatar_url || '/og-image.png',
    imageAlt: `${data.profile.full_name} — Frontend Developer specializing in React, JavaScript, and Tailwind CSS`,
  });

  usePersonStructuredData(data.profile, data.socialLinks);

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      const el = document.getElementById(targetId);
      if (el) {
        requestAnimationFrame(() => {
          el.scrollIntoView({ behavior: 'smooth' });
        });
      }
    }
  }, [location.hash]);

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#111111]">
      <Navbar fullName={data.profile.full_name} />
      <main id="main-content" className="flex-1">
        {error && (
          <div
            role="alert"
            className="border-b border-[#111111] bg-[#F5F6F7] px-5 py-3.5 sm:px-8 lg:px-12"
          >
            <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 text-xs text-[#111111]">
              <span className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </span>
              <button
                type="button"
                disabled={isLoading}
                onClick={() => void refresh()}
                className="inline-flex min-h-9 items-center gap-1.5 border border-[#111111] bg-white px-3 py-1.5 font-medium text-[#111111] hover:bg-[#8CCFFF]/25"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          </div>
        )}
        <HeroSection profile={data.profile} />
        <AboutSection profile={data.profile} />
        <ExperienceSection experiences={data.experiences} />
        <ProjectsSection projects={data.projects} />
        <SkillsSection skills={data.skills} />
        <EducationSection
          education={data.education}
          certifications={data.certifications}
        />
        <ContactSection profile={data.profile} socialLinks={data.socialLinks} />
      </main>
      <Footer profile={data.profile} socialLinks={data.socialLinks} />
    </div>
  );
}
