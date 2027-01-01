import React from 'react';

interface BrandMarkProps {
  size?: number;
  className?: string;
}

/**
 * Minimalist geometric SIKU LAKO brand mark.
 * Two opposing precision arcs framing a central meridian dot —
 * symbolizing a single personal day coming into focus.
 */
export const BrandMark: React.FC<BrandMarkProps> = ({size = 24, className = ''}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    aria-hidden="true"
    className={`shrink-0 ${className}`}
  >
    <path
      d="M10 24A14 14 0 0 1 33.4 13.6"
      stroke="currentColor"
      strokeWidth="3.6"
      strokeLinecap="round"
    />
    <path
      d="M38 24A14 14 0 0 1 14.6 34.4"
      stroke="currentColor"
      strokeWidth="3.6"
      strokeLinecap="round"
    />
    <circle cx="24" cy="24" r="3.4" fill="currentColor" />
  </svg>
);
