import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { usePortfolio } from '@/context/usePortfolio';
import { usePageMeta } from '@/lib/seo';

export function NotFoundPage() {
  const { data } = usePortfolio();

  usePageMeta({
    title: `Page Not Found — ${data.profile.full_name}`,
    description: 'The requested page could not be found.',
    noIndex: true,
  });

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#111111]">
      <Navbar fullName={data.profile.full_name} />
      <main id="main-content" className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col justify-center px-5 py-24 sm:px-8 lg:px-12">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#666666]">
          404 / Not Found
        </p>
        <h1 className="mt-4 font-display text-4xl font-bold tracking-[-0.03em] text-[#111111] sm:text-5xl">
          This page doesn&apos;t exist.
        </h1>
        <p className="mt-4 max-w-md text-base leading-relaxed text-[#666666]">
          The URL you visited may have moved or been mistyped.
        </p>
        <div className="mt-8">
          <Link
            to="/"
            className="focus-on-dark inline-flex min-h-12 items-center gap-2 bg-[#111111] px-6 py-3 text-sm font-medium text-white"
          >
            <ArrowLeft className="h-4 w-4 text-[#8CCFFF]" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </div>
      </main>
      <Footer profile={data.profile} socialLinks={data.socialLinks} />
    </div>
  );
}
