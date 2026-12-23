import { useEffect } from 'react';
import { supabaseUrl } from '@/lib/supabase';
import type { Profile, SocialLink } from '@/types/portfolio';

interface PageMetaOptions {
  title: string;
  description: string;
  path?: string;
  type?: 'website' | 'article';
  image?: string | null;
  imageAlt?: string;
  noIndex?: boolean;
}

const DEFAULT_OG_IMAGE_PATH = '/og-image.png';

function resolveSiteBaseUrl(): string {
  const configured = import.meta.env.VITE_SITE_URL?.trim();
  if (
    configured &&
    !configured.includes('YOUR_PRODUCTION_DOMAIN') &&
    !configured.includes('your-domain')
  ) {
    return configured.replace(/\/$/, '');
  }
  return window.location.origin.replace(/\/$/, '');
}

function resolveAbsoluteUrl(siteBase: string, value: string): string {
  if (/^https?:\/\//i.test(value)) {
    return value;
  }
  return `${siteBase}${value.startsWith('/') ? value : `/${value}`}`;
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attr, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

export function usePageMeta({
  title,
  description,
  path = '/',
  type = 'website',
  image = null,
  imageAlt = 'Ebuka Augustine — Frontend Developer specializing in React, JavaScript, and Tailwind CSS',
  noIndex = false,
}: PageMetaOptions) {
  useEffect(() => {
    const siteBase = resolveSiteBaseUrl();
    const canonicalUrl = `${siteBase}${path.startsWith('/') ? path : `/${path}`}`;
    const ogImageUrl = resolveAbsoluteUrl(siteBase, image || DEFAULT_OG_IMAGE_PATH);

    document.title = title;
    setMetaTag('name', 'description', description);
    setMetaTag('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow');

    setMetaTag('property', 'og:site_name', 'Ebuka Augustine');
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:type', type);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:image', ogImageUrl);
    setMetaTag('property', 'og:image:alt', imageAlt);

    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:image', ogImageUrl);
    setMetaTag('name', 'twitter:image:alt', imageAlt);

    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = canonicalUrl;
  }, [title, description, path, type, image, imageAlt, noIndex]);
}

export function usePersonStructuredData(profile: Profile, socialLinks: SocialLink[]) {
  useEffect(() => {
    const siteBase = resolveSiteBaseUrl();
    const sameAs = socialLinks
      .map((link) => link.url?.trim())
      .filter((url): url is string => Boolean(url && /^https?:\/\//i.test(url)));

    const schema: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: profile.full_name,
      jobTitle: profile.professional_title,
      description: profile.hero_subheadline,
      url: `${siteBase}/`,
      address: {
        '@type': 'PostalAddress',
        addressCountry: 'NG',
        addressRegion: profile.location || 'Nigeria',
      },
      alumniOf: {
        '@type': 'CollegeOrUniversity',
        name: 'Crown Polytechnic, Ado-Ekiti, Nigeria',
      },
      worksFor: {
        '@type': 'Organization',
        name: 'Softswap Universe Limited',
      },
      knowsAbout: [
        'Frontend Development',
        'React',
        'JavaScript',
        'TypeScript',
        'Tailwind CSS',
        'HTML5',
        'CSS3',
        'Node.js',
        'Express.js',
        'Supabase',
        'PostgreSQL',
        'REST API Integration',
      ],
    };

    if (profile.avatar_url) {
      schema.image = profile.avatar_url;
    }
    if (sameAs.length > 0) {
      schema.sameAs = sameAs;
    }

    let script = document.getElementById('person-jsonld') as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = 'person-jsonld';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(schema);
  }, [profile, socialLinks]);
}

export function useSupabasePreconnect() {
  useEffect(() => {
    if (!supabaseUrl) return;
    let origin: string;
    try {
      origin = new URL(supabaseUrl).origin;
    } catch {
      return;
    }
    if (document.head.querySelector(`link[rel="preconnect"][href="${origin}"]`)) {
      return;
    }
    const link = document.createElement('link');
    link.rel = 'preconnect';
    link.href = origin;
    link.crossOrigin = 'anonymous';
    document.head.appendChild(link);
  }, []);
}
