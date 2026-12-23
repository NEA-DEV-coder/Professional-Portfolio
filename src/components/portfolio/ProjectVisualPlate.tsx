import { useState } from 'react';

interface ProjectVisualPlateProps {
  slug: string;
  title: string;
  category: string;
  coverImageUrl: string | null;
  coverImageAlt: string | null;
  priority?: boolean;
}

/**
 * Art-directed editorial interface plates built strictly within the official
 * palette (#FFFFFF, #111111, #F5F6F7, #666666, #8CCFFF) when no custom project
 * screenshot has been uploaded yet via Supabase Storage.
 */
function EditorialWireframeArt({ slug, title, category }: { slug: string; title: string; category: string }) {
  if (slug === 'linkup') {
    return (
      <div
        role="img"
        aria-label={`${title} — ${category} editorial interface preview`}
        className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#F5F6F7] p-6 sm:p-10"
      >
        {/* Architectural grid lines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              'linear-gradient(to right, #E4E6E9 1px, transparent 1px), linear-gradient(to bottom, #E4E6E9 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
        <div className="relative z-10 flex items-end gap-4 sm:gap-7">
          {/* Primary Phone Frame */}
          <div className="w-36 border border-[#111111] bg-white p-3 sm:w-48 sm:p-4">
            <div className="flex items-center justify-between border-b border-[#E4E6E9] pb-2">
              <span className="font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-[#111111]">
                LINKUP
              </span>
              <span className="h-2 w-2 bg-[#8CCFFF]" />
            </div>
            <div className="mt-3 flex items-center gap-2">
              <div className="h-7 w-7 border border-[#111111] bg-[#F5F6F7]" />
              <div className="flex-1 space-y-1.5">
                <div className="h-2 w-20 bg-[#111111]" />
                <div className="h-1.5 w-14 bg-[#E4E6E9]" />
              </div>
            </div>
            <div className="mt-3 h-20 w-full border border-[#E4E6E9] bg-[#F5F6F7] p-2.5 sm:h-24">
              <div className="h-2 w-12 bg-[#8CCFFF]" />
              <div className="mt-3 h-2 w-full bg-[#111111]/15" />
              <div className="mt-1.5 h-2 w-3/4 bg-[#111111]/15" />
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-[#E4E6E9] pt-2">
              <div className="h-1.5 w-8 bg-[#666666]" />
              <div className="h-4 w-12 bg-[#111111]" />
            </div>
          </div>

          {/* Secondary Offset Phone Frame */}
          <div className="hidden w-40 border border-[#111111]/25 bg-white p-3.5 sm:block">
            <div className="flex items-center justify-between border-b border-[#E4E6E9] pb-2">
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#666666]">
                CONNECTIONS
              </span>
              <span className="h-1.5 w-4 bg-[#8CCFFF]" />
            </div>
            <div className="mt-3 space-y-2.5">
              {[0, 1, 2].map((row) => (
                <div key={row} className="flex items-center justify-between border border-[#E4E6E9] p-2">
                  <div className="flex items-center gap-2">
                    <div className="h-5 w-5 bg-[#111111]" />
                    <div className="space-y-1">
                      <div className="h-1.5 w-14 bg-[#111111]" />
                      <div className="h-1 w-10 bg-[#666666]/40" />
                    </div>
                  </div>
                  <div className="h-3 w-3 bg-[#8CCFFF]" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (slug === 'e-commerce-shopping-cart') {
    return (
      <div
        role="img"
        aria-label={`${title} — ${category} editorial interface preview`}
        className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#F5F6F7] p-3 sm:p-6 lg:p-8"
      >
        <div className="relative z-10 w-full max-w-[540px] border border-[#111111]/20 bg-white">
          <div className="flex items-center justify-between border-b border-[#E4E6E9] px-3 py-2 sm:px-4 sm:py-2.5">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 bg-[#111111]" />
              <span className="h-2 w-2 bg-[#8CCFFF]" />
              <span className="h-2 w-2 bg-[#E4E6E9]" />
            </div>
            <span className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-[#666666] sm:text-[10px]">
              STOREFRONT · CART
            </span>
          </div>
          <div className="grid grid-cols-12">
            <div className="col-span-7 border-r border-[#E4E6E9] p-2.5 sm:p-4">
              <div className="grid grid-cols-2 gap-2 sm:gap-3">
                {[0, 1, 2, 3].map((item) => (
                  <div key={item} className="border border-[#E4E6E9] p-1.5 sm:p-2">
                    <div className="aspect-[16/10] bg-[#F5F6F7] sm:aspect-[4/3]" />
                    <div className="mt-1.5 h-1.5 w-4/5 bg-[#111111] sm:mt-2 sm:h-2" />
                    <div className="mt-1 flex items-center justify-between sm:mt-1.5">
                      <div className="h-1 w-6 bg-[#666666] sm:h-1.5 sm:w-8" />
                      <div className="h-2.5 w-2.5 bg-[#8CCFFF] sm:h-3 sm:w-3" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="col-span-5 flex flex-col justify-between bg-[#F5F6F7]/50 p-2.5 sm:p-4">
              <div>
                <div className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-[#111111] sm:text-[10px]">
                  CART SUMMARY
                </div>
                <div className="mt-2 space-y-2 sm:mt-3 sm:space-y-2.5">
                  <div className="flex items-center justify-between border-b border-[#E4E6E9] pb-1.5 sm:pb-2">
                    <div className="h-1.5 w-12 bg-[#111111] sm:h-2 sm:w-16" />
                    <div className="h-1.5 w-5 bg-[#666666] sm:h-2 sm:w-6" />
                  </div>
                  <div className="flex items-center justify-between border-b border-[#E4E6E9] pb-1.5 sm:pb-2">
                    <div className="h-1.5 w-10 bg-[#111111] sm:h-2 sm:w-12" />
                    <div className="h-1.5 w-6 bg-[#666666] sm:h-2 sm:w-8" />
                  </div>
                </div>
              </div>
              <div className="mt-3 space-y-1.5 sm:mt-6 sm:space-y-2">
                <div className="flex justify-between">
                  <div className="h-1.5 w-8 bg-[#666666] sm:h-2 sm:w-10" />
                  <div className="h-1.5 w-10 bg-[#111111] sm:h-2 sm:w-12" />
                </div>
                <div className="h-5 w-full bg-[#111111] sm:h-7" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Real Estate platforms (PropNest & Akure Housing)
  const isPropNest = slug === 'propnest';
  return (
    <div
      role="img"
      aria-label={`${title} — ${category} editorial interface preview`}
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#F5F6F7] p-3 sm:p-6 lg:p-8"
    >
      <div className="relative z-10 w-full max-w-[540px] border border-[#111111]/20 bg-white">
        {/* Minimalist Browser Bar */}
        <div className="flex items-center justify-between border-b border-[#E4E6E9] px-3 py-2 sm:px-4 sm:py-2.5">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 bg-[#111111]" />
            <span className="h-2 w-2 bg-[#8CCFFF]" />
            <span className="h-2 w-2 bg-[#E4E6E9]" />
          </div>
          <span className="truncate pl-2 font-mono text-[8.5px] uppercase tracking-[0.12em] text-[#666666] sm:text-[10px]">
            {isPropNest ? 'SALES · RENTALS · SHORTLETS' : 'PROPERTY DISCOVERY'}
          </span>
        </div>

        {/* Interface Composition */}
        <div className="p-3 sm:p-5">
          {/* Filter Bar */}
          <div className="flex items-center justify-between border border-[#E4E6E9] bg-[#F5F6F7] px-2.5 py-1.5 sm:px-3 sm:py-2">
            <div className="flex items-center gap-2">
              <span className="inline-block h-1.5 w-10 bg-[#111111] sm:h-2 sm:w-12" />
              <span className="inline-block h-1.5 w-8 bg-[#666666]/40 sm:h-2 sm:w-10" />
              <span className="hidden h-2 w-10 bg-[#666666]/40 sm:inline-block" />
            </div>
            <span className="inline-block h-3.5 w-10 bg-[#8CCFFF] sm:h-4 sm:w-14" />
          </div>

          {/* Listing Grid */}
          <div className="mt-3 grid grid-cols-3 gap-2 sm:mt-4 sm:gap-3">
            {[0, 1, 2].map((card) => (
              <div key={card} className="border border-[#E4E6E9] p-1.5 sm:p-2">
                <div className="relative aspect-[4/3] bg-[#F5F6F7]">
                  {card === 0 && (
                    <span className="absolute top-1 left-1 h-1.5 w-6 bg-[#8CCFFF] sm:top-1.5 sm:left-1.5 sm:h-2 sm:w-8" />
                  )}
                  <div className="absolute right-1.5 bottom-1.5 left-1.5 flex items-end gap-1 sm:right-2 sm:bottom-2 sm:left-2">
                    <div className="h-4 w-1/3 bg-[#111111]/15 sm:h-6" />
                    <div className="h-6 w-1/3 bg-[#111111]/25 sm:h-9" />
                    <div className="h-3.5 w-1/3 bg-[#111111]/10 sm:h-5" />
                  </div>
                </div>
                <div className="mt-2 h-1.5 w-4/5 bg-[#111111] sm:mt-2.5 sm:h-2" />
                <div className="mt-1 h-1 w-3/5 bg-[#666666]/50 sm:mt-1.5 sm:h-1.5" />
                <div className="mt-2 flex items-center justify-between border-t border-[#E4E6E9] pt-1.5 sm:mt-2.5 sm:pt-2">
                  <div className="h-1 w-6 bg-[#111111] sm:h-1.5 sm:w-8" />
                  <div className="h-1 w-4 bg-[#8CCFFF] sm:h-1.5 sm:w-5" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProjectVisualPlate({
  slug,
  title,
  category,
  coverImageUrl,
  coverImageAlt,
  priority = false,
}: ProjectVisualPlateProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showImage = Boolean(coverImageUrl && failedUrl !== coverImageUrl);

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#E4E6E9] bg-[#F5F6F7] transition-colors duration-300 group-hover:border-[#111111]/40">
      {showImage ? (
        <img
          src={coverImageUrl!}
          alt={coverImageAlt || `${title} — ${category} application screenshot`}
          loading={priority ? undefined : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          decoding="async"
          width={960}
          height={600}
          onError={() => setFailedUrl(coverImageUrl)}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.015]"
        />
      ) : (
        <EditorialWireframeArt slug={slug} title={title} category={category} />
      )}
    </div>
  );
}
