import { Reveal } from '@/components/ui/Reveal';
import type { Profile } from '@/types/portfolio';

interface AboutSectionProps {
  profile: Profile;
}

export function AboutSection({ profile }: AboutSectionProps) {
  return (
    <section
      id="about"
      tabIndex={-1}
      className="border-b border-[#E4E6E9] bg-white py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Left Sticky Editorial Header & Profile Ledger */}
          <div className="lg:col-span-5">
            <Reveal>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#666666]">
                <span className="text-[#111111]">01</span> / About Me
              </p>
              <h2 className="mt-4 font-display text-3xl leading-[1.15] font-bold tracking-[-0.03em] text-[#111111] sm:text-4xl">
                {profile.about_heading}
              </h2>
            </Reveal>

            <Reveal delay={0.08}>
              <dl className="mt-10 divide-y divide-[#E4E6E9] border-t border-b border-[#E4E6E9]">
                <div className="grid grid-cols-12 gap-x-4 py-3.5 text-sm">
                  <dt className="col-span-5 font-mono text-xs uppercase tracking-[0.1em] text-[#666666]">
                    Background
                  </dt>
                  <dd className="col-span-7 font-medium text-[#111111]">
                    HND, Computer Science
                  </dd>
                </div>
                <div className="grid grid-cols-12 gap-x-4 py-3.5 text-sm">
                  <dt className="col-span-5 font-mono text-xs uppercase tracking-[0.1em] text-[#666666]">
                    Experience
                  </dt>
                  <dd className="col-span-7 font-medium text-[#111111]">
                    {profile.years_experience} in Frontend Development
                  </dd>
                </div>
                <div className="grid grid-cols-12 gap-x-4 py-3.5 text-sm">
                  <dt className="col-span-5 font-mono text-xs uppercase tracking-[0.1em] text-[#666666]">
                    Discipline
                  </dt>
                  <dd className="col-span-7 font-medium text-[#111111]">
                    Responsive UI, React, API Integration
                  </dd>
                </div>
                <div className="grid grid-cols-12 gap-x-4 py-3.5 text-sm">
                  <dt className="col-span-5 font-mono text-xs uppercase tracking-[0.1em] text-[#666666]">
                    Location
                  </dt>
                  <dd className="col-span-7 font-medium text-[#111111]">
                    {profile.location} (Remote Worldwide)
                  </dd>
                </div>
              </dl>
            </Reveal>
          </div>

          {/* Right Narrative Column */}
          <div className="lg:col-span-7 lg:pl-6">
            <Reveal delay={0.1}>
              <div className="space-y-6 text-[16.5px] leading-[1.78] text-[#111111]/85">
                {profile.about_paragraphs.map((paragraph, index) => (
                  <p
                    key={index}
                    className={
                      index === 0
                        ? 'text-lg leading-[1.7] font-medium text-[#111111] sm:text-[19px]'
                        : 'text-[#666666]'
                    }
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.15}>
              <div className="mt-10 grid grid-cols-1 gap-6 border-t border-[#E4E6E9] pt-8 sm:grid-cols-3">
                <div>
                  <span
                    aria-hidden="true"
                    className="inline-block h-1 w-8 bg-[#8CCFFF]"
                  />
                  <h3 className="mt-3 font-display text-sm font-bold text-[#111111]">
                    Responsive Craft
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#666666]">
                    Interfaces built for readability and precision across desktop, tablet, and mobile screens.
                  </p>
                </div>
                <div>
                  <span
                    aria-hidden="true"
                    className="inline-block h-1 w-8 bg-[#8CCFFF]"
                  />
                  <h3 className="mt-3 font-display text-sm font-bold text-[#111111]">
                    API Integration
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#666666]">
                    Connecting clean frontend state with RESTful services, PostgreSQL, and Supabase backends.
                  </p>
                </div>
                <div>
                  <span
                    aria-hidden="true"
                    className="inline-block h-1 w-8 bg-[#8CCFFF]"
                  />
                  <h3 className="mt-3 font-display text-sm font-bold text-[#111111]">
                    UI/UX Awareness
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#666666]">
                    Visual design discipline applied directly in code—hierarchy, spacing, contrast, and usability.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
