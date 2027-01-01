import React from 'react';

interface OfficialCoverArtProps {
  customCoverDataUrl?: string;
  coverMode?: 'official' | 'custom';
  title?: string;
  subtitle?: string;
  compact?: boolean;
  className?: string;
}

export const OfficialCoverArt: React.FC<OfficialCoverArtProps> = ({
  customCoverDataUrl,
  coverMode = 'official',
  title = 'SIKU LAKO',
  subtitle = 'Your day. Your moment.',
  compact = false,
  className = '',
}) => {
  if (coverMode === 'custom' && customCoverDataUrl) {
    return (
      <div className={`relative overflow-hidden bg-[var(--sl-bg)] ${className}`}>
        <img
          src={customCoverDataUrl}
          alt={title}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        <div className="absolute right-0 bottom-0 left-0 p-6 md:p-8">
          <p className="font-display text-2xl font-semibold tracking-tight text-white md:text-3xl">
            {title}
          </p>
          <p className="mt-1 text-xs tracking-wide text-white/85 md:text-sm">{subtitle}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{
        background:
          'radial-gradient(ellipse 95% 85% at 50% 34%, var(--sl-cover-start) 0%, var(--sl-cover-mid) 56%, var(--sl-cover-end) 100%)',
      }}
    >
      <svg
        viewBox="0 0 800 520"
        className="h-full w-full object-cover"
        aria-hidden="true"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Subtle architectural grid & concentric horizon */}
        <rect
          x="26"
          y="22"
          width="748"
          height="476"
          rx="16"
          fill="none"
          style={{stroke: 'var(--sl-cover-stroke)'}}
          strokeOpacity="0.18"
          strokeWidth="1"
        />
        <circle
          cx="400"
          cy="228"
          r="210"
          fill="none"
          style={{stroke: 'var(--sl-cover-stroke)'}}
          strokeOpacity="0.10"
          strokeWidth="1"
        />
        <circle
          cx="400"
          cy="228"
          r="156"
          fill="none"
          style={{stroke: 'var(--sl-cover-stroke)'}}
          strokeOpacity="0.18"
          strokeWidth="1"
          strokeDasharray="4 10"
        />

        {/* Minimalist geometric SIKU LAKO monogram scaled large */}
        <path
          d="M322 228A78 78 0 0 1 452 170"
          fill="none"
          style={{stroke: 'var(--sl-cover-stroke)'}}
          strokeWidth="18"
          strokeLinecap="round"
          strokeOpacity="0.92"
        />
        <path
          d="M478 228A78 78 0 0 1 348 286"
          fill="none"
          style={{stroke: 'var(--sl-cover-stroke)'}}
          strokeWidth="18"
          strokeLinecap="round"
          strokeOpacity="0.92"
        />
        <circle
          cx="400"
          cy="228"
          r="19"
          style={{fill: 'var(--sl-cover-stroke)'}}
        />
      </svg>

      <div
        className={`pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center text-center ${
          compact ? 'px-4 pb-5' : 'px-6 pb-8 md:pb-10'
        }`}
      >
        <p
          className={`font-display font-semibold tracking-tight ${
            compact ? 'text-xl' : 'text-2xl md:text-3xl'
          }`}
          style={{color: 'var(--sl-cover-text)'}}
        >
          {title}
        </p>
        <p
          className={`mt-1 tracking-wide ${compact ? 'text-xs' : 'text-xs md:text-sm'}`}
          style={{color: 'var(--sl-cover-muted)'}}
        >
          {subtitle}
        </p>
      </div>
    </div>
  );
};
