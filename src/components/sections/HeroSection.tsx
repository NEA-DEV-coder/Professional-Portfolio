import { ArrowDownRight, Download } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PortraitFrame } from '@/components/portfolio/PortraitFrame';
import { Reveal } from '@/components/ui/Reveal';
import { sanitizeExternalUrl } from '@/lib/security';
import type { Profile } from '@/types/portfolio';

interface HeroSectionProps {
  profile: Profile;
}

export function HeroSection({ profile }: HeroSectionProps) {
  const safeCvUrl = sanitizeExternalUrl(profile.cv_url);

  const infoItems =
    profile.info_strip && profile.info_strip.length > 0
      ? profile.info_strip
      : [
          { label: 'Experience', value: '3+ Years of Experience' },
          { label: 'Core Stack', value: 'React & JavaScript' },
          { label: 'Focus', value: 'Web Application Development' },
          { label: 'Location', value: 'Based in Nigeria' },
        ];

  return (
    <section className="border-b border-[#E4E6E9] bg-white">
      <div className="mx-auto max-w-[1280px] px-5 pt-10 pb-14 sm:px-8 sm:pt-18 sm:pb-20 lg:px-12 lg:pt-24 lg:pb-24">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Editorial Copy Column */}
          <div className="lg:col-span-7 lg:pt-3">
            <Reveal>
              <div className="inline-flex items-center gap-2.5 border border-[#E4E6E9] bg-[#F5F6F7] px-3.5 py-1.5">
                <span
                  aria-hidden="true"
                  className="inline-block h-2 w-2 shrink-0 bg-[#8CCFFF]"
                />
                <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#111111]">
                  {profile.availability_status}
                </span>
              </div>
            </Reveal>

            <Reveal delay={0.05}>
              <h1 className="mt-6 font-display text-[2.05rem] leading-[1.1] font-bold tracking-[-0.035em] text-[#111111] sm:mt-7 sm:text-[3rem] sm:leading-[1.07] lg:text-[3.5rem] xl:text-[4rem] xl:leading-[1.05]">
                {profile.hero_headline}
              </h1>
            </Reveal>

            <Reveal delay={0.1}>
              <p className="mt-6 max-w-[58ch] text-[15.5px] leading-[1.72] text-[#666666] sm:mt-7 sm:text-[17.5px]">
                {profile.hero_subheadline}
              </p>
            </Reveal>

            <Reveal delay={0.14}>
              <div className="mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                <a
                  href="#projects"
                  className="focus-on-dark group inline-flex min-h-12 w-full items-center justify-center gap-3 border border-[#111111] bg-[#111111] px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#111111]/88 active:translate-y-px sm:w-auto"
                >
                  <span>Explore My Work</span>
                  <ArrowDownRight
                    className="h-4 w-4 text-[#8CCFFF] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>

                {safeCvUrl ? (
                  <a
                    href={safeCvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 border border-[#111111] bg-white px-6 py-3.5 text-sm font-medium text-[#111111] transition-colors hover:bg-[#8CCFFF]/25 active:translate-y-px sm:w-auto"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Download My CV</span>
                  </a>
                ) : (
                  <Link
                    to="/cv"
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 border border-[#111111] bg-white px-6 py-3.5 text-sm font-medium text-[#111111] transition-colors hover:bg-[#8CCFFF]/25 active:translate-y-px sm:w-auto"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Download My CV</span>
                  </Link>
                )}
              </div>
            </Reveal>

            <Reveal delay={0.18}>
              <div className="mt-10 border-t border-[#E4E6E9] pt-5 sm:mt-12 sm:pt-6">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#666666]">
                  {profile.professional_title}
                </p>
              </div>
            </Reveal>
          </div>

          {/* Portrait Column */}
          <div className="lg:col-span-5">
            <Reveal delay={0.12}>
              <div className="mx-auto max-w-md lg:ml-auto lg:max-w-none">
                <PortraitFrame
                  avatarUrl={profile.avatar_url}
                  avatarAlt={profile.avatar_alt}
                  fullName={profile.full_name}
                  location={profile.location}
                />
              </div>
            </Reveal>
          </div>
        </div>
      </div>

      {/* Refined Professional Information Strip */}
      <div className="border-t border-[#E4E6E9] bg-[#F5F6F7]">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {infoItems.map((item, idx) => (
              <div
                key={`${item.label}-${idx}`}
                className="border-b border-[#E4E6E9] py-5 last:border-b-0 sm:py-6 sm:odd:border-r sm:odd:pr-6 sm:even:pl-6 sm:nth-last-[-n+2]:border-b-0 lg:border-r lg:border-b-0 lg:px-7 lg:first:pl-0 lg:last:border-r-0 lg:last:pr-0"
              >
                <dt className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#666666]">
                  <span
                    aria-hidden="true"
                    className="inline-block h-1.5 w-1.5 shrink-0 bg-[#8CCFFF]"
                  />
                  {item.label}
                </dt>
                <dd className="mt-2 font-display text-[15px] font-semibold text-[#111111]">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
