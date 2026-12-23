import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { sanitizeExternalUrl } from '@/lib/security';
import type { Profile, SocialLink } from '@/types/portfolio';

interface FooterProps {
  profile: Profile;
  socialLinks: SocialLink[];
}

export function Footer({ profile, socialLinks }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[#111111] bg-white">
      <div className="mx-auto max-w-[1280px] px-5 py-14 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:items-end">
          <div className="md:col-span-6">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#666666]">
              {profile.availability_status}
            </p>
            <p className="mt-3 font-display text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
              {profile.full_name}
            </p>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#666666]">
              {profile.professional_title} · Based in {profile.location}.
            </p>
          </div>

          <div className="flex flex-col gap-4 md:col-span-6 md:items-end">
            <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
              {socialLinks.map((link) => {
                const safeUrl = sanitizeExternalUrl(link.url, {
                  allowMailto: link.platform.toLowerCase() === 'email',
                });

                return (
                  <li key={link.id}>
                    {safeUrl ? (
                      <a
                        href={safeUrl}
                        target={safeUrl.startsWith('mailto:') ? undefined : '_blank'}
                        rel={safeUrl.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                        className="inline-flex min-h-10 items-center gap-1 font-medium text-[#111111] underline decoration-[#8CCFFF] decoration-2 underline-offset-4 transition-colors hover:decoration-[#111111]"
                      >
                        {link.label}
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="inline-flex min-h-10 items-center text-[#666666]">
                        {link.label}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-[#E4E6E9] pt-6 text-xs text-[#666666] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {currentYear} {profile.full_name}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex min-h-10 items-center transition-colors hover:text-[#111111]"
            >
              Back to top
            </a>
            <Link
              to="/admin"
              className="inline-flex min-h-10 items-center transition-colors hover:text-[#111111]"
            >
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
