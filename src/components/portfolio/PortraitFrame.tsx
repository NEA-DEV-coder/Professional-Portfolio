import { useState } from 'react';
import { Camera } from 'lucide-react';

interface PortraitFrameProps {
  avatarUrl: string | null;
  avatarAlt: string | null;
  fullName: string;
  location: string;
}

export function PortraitFrame({
  avatarUrl,
  avatarAlt,
  fullName,
  location,
}: PortraitFrameProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showImage = Boolean(avatarUrl && failedUrl !== avatarUrl);

  const resolvedAlt =
    avatarAlt && !avatarAlt.toLowerCase().includes('placeholder')
      ? avatarAlt
      : `${fullName} — Frontend Developer based in ${location}`;

  return (
    <figure className="w-full">
      <div className="relative aspect-[4/5] w-full overflow-hidden border border-[#111111]/15 bg-[#F5F6F7]">
        {showImage ? (
          <img
            src={avatarUrl!}
            alt={resolvedAlt}
            fetchPriority="high"
            decoding="async"
            width={640}
            height={800}
            onError={() => setFailedUrl(avatarUrl)}
            className="h-full w-full object-cover object-[50%_18%]"
          />
        ) : (
          <div
            role="img"
            aria-label={avatarAlt || `Professional portrait placeholder for ${fullName}`}
            className="relative flex h-full w-full flex-col justify-between p-6 sm:p-8"
          >
            {/* Architectural registration marks for studio placeholder frame */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-3 left-3 z-10 h-3 w-3 border-t-2 border-l-2 border-[#111111]/40"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-3 right-3 z-10 h-3 w-3 border-t-2 border-r-2 border-[#8CCFFF]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-3 left-3 z-10 h-3 w-3 border-b-2 border-l-2 border-[#8CCFFF]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-3 bottom-3 z-10 h-3 w-3 border-r-2 border-b-2 border-[#111111]/40"
            />
            {/* Subtle Swiss architectural grid lines */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-60"
              style={{
                backgroundImage:
                  'linear-gradient(to right, #E4E6E9 1px, transparent 1px), linear-gradient(to bottom, #E4E6E9 1px, transparent 1px)',
                backgroundSize: '48px 48px',
              }}
            />

            <div className="relative z-10 flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#666666]">
                PORTRAIT / 01
              </span>
              <span className="inline-block h-2 w-2 bg-[#8CCFFF]" aria-hidden="true" />
            </div>

            <div className="relative z-10 my-auto flex flex-col items-center text-center">
              <div className="flex h-28 w-28 items-center justify-center border border-[#111111] bg-white sm:h-32 sm:w-32">
                <span className="font-display text-4xl font-bold tracking-tight text-[#111111] sm:text-5xl">
                  EA
                </span>
              </div>
              <div className="mt-6 flex items-center gap-2 border border-[#E4E6E9] bg-white px-3.5 py-1.5">
                <Camera className="h-3.5 w-3.5 text-[#111111]" aria-hidden="true" />
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#111111]">
                  Studio Portrait Frame
                </span>
              </div>
              <p className="mt-3 max-w-[24ch] text-xs leading-relaxed text-[#666666]">
                Replaceable with a real photograph directly from the Admin Dashboard.
              </p>
            </div>

            <div className="relative z-10 flex items-center justify-between border-t border-[#111111]/12 pt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-[#666666]">
              <span>4:5 RATIO</span>
              <span>{location}</span>
            </div>
          </div>
        )}
      </div>
      <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-[#666666]">
        <span className="font-medium text-[#111111]">{fullName}</span>
        <span className="font-mono text-[11px] uppercase tracking-[0.12em]">
          Frontend Engineer · {location}
        </span>
      </figcaption>
    </figure>
  );
}
