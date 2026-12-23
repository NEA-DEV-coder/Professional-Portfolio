import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

interface NavItem {
  id: string;
  label: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
];

export function Navbar({ fullName }: { fullName: string }) {
  const location = useLocation();
  const navigate = useNavigate();
  const isHomePage = location.pathname === '/';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');

  // Scrollspy with native CSS scroll-target-group progressive enhancement + IntersectionObserver fallback
  useEffect(() => {
    if (!isHomePage) {
      return;
    }

    const sectionIds = NAV_ITEMS.map((item) => item.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-28% 0px -55% 0px', threshold: [0, 0.15, 0.4] },
    );

    elements.forEach((el) => observer.observe(el));

    const handleScrollTop = () => {
      if (window.scrollY < 160) {
        setActiveSection('');
      }
    };
    window.addEventListener('scroll', handleScrollTop, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScrollTop);
    };
  }, [isHomePage]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const handleNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    if (!isHomePage) {
      navigate(`/#${sectionId}`);
    }
  };

  return (
    <header id="top" className="sticky top-0 z-40 border-b border-[#E4E6E9] bg-white">
      <a
        href="#main-content"
        className="visually-hidden fixed top-3 left-3 z-50 border border-[#111111] bg-[#111111] px-4 py-2.5 text-sm font-medium text-white"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-5 sm:h-18 sm:px-8 lg:px-12">
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className="inline-flex min-h-11 shrink-0 items-center gap-2.5 text-sm font-bold tracking-[-0.02em] text-[#111111]"
        >
          <span
            aria-hidden="true"
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center bg-[#111111] font-mono text-[10px] font-medium text-white"
          >
            EA
          </span>
          <span className="whitespace-nowrap font-display text-[15px] font-bold tracking-[-0.02em]">
            {fullName}
          </span>
          <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 bg-[#8CCFFF]" />
        </Link>

        {/* Single Primary Navigation Landmark */}
        <nav aria-label="Primary" className="flex items-center">
          <ul className="primary-nav-list hidden items-center gap-5 md:flex lg:gap-7 xl:gap-8">
            {NAV_ITEMS.map((item) => {
              const isActive = isHomePage && activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={isHomePage ? `#${item.id}` : `/#${item.id}`}
                    onClick={() => handleNavClick(item.id)}
                    aria-current={isActive ? 'true' : undefined}
                    className={`primary-nav-link inline-flex min-h-11 items-center whitespace-nowrap text-[13.5px] font-medium tracking-[-0.01em] transition-colors ${
                      isActive
                        ? 'target-current text-[#111111]'
                        : 'text-[#666666] hover:text-[#111111]'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>

          <a
            href={isHomePage ? '#contact' : '/#contact'}
            onClick={() => handleNavClick('contact')}
            className="focus-on-dark ml-6 hidden min-h-10 items-center whitespace-nowrap border border-[#111111] bg-[#111111] px-4 py-2 text-xs font-medium tracking-[0.02em] text-white transition-colors hover:bg-[#111111]/88 active:translate-y-px lg:inline-flex xl:ml-8"
          >
            Get in Touch
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex min-h-11 min-w-11 items-center justify-center border border-[#E4E6E9] bg-white text-[#111111] transition-colors hover:border-[#111111] md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </nav>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-[#E4E6E9] bg-white px-5 py-4 md:hidden"
        >
          <ul className="divide-y divide-[#E4E6E9]">
            {NAV_ITEMS.map((item, idx) => {
              const isActive = isHomePage && activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={isHomePage ? `#${item.id}` : `/#${item.id}`}
                    onClick={() => handleNavClick(item.id)}
                    aria-current={isActive ? 'true' : undefined}
                    className={`flex min-h-12 items-center justify-between py-3 text-base font-medium ${
                      isActive ? 'text-[#111111]' : 'text-[#666666]'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span className="font-mono text-xs text-[#666666]">
                        0{idx + 1}
                      </span>
                      <span>{item.label}</span>
                    </span>
                    {isActive && (
                      <span aria-hidden="true" className="h-2 w-2 bg-[#8CCFFF]" />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 border-t border-[#E4E6E9] pt-4">
            <a
              href={isHomePage ? '#contact' : '/#contact'}
              onClick={() => handleNavClick('contact')}
              className="focus-on-dark flex min-h-12 w-full items-center justify-center bg-[#111111] px-5 py-3 text-sm font-medium text-white"
            >
              Get in Touch
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
