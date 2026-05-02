import { cn } from "@/lib/utils";

/**
 * Hacktual brand mark — three peaks (echoing the mountain scene background)
 * with a target dot above the rightmost peak. Uses currentColor so it tints
 * with text-* utilities.
 */
export function HacktualLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("inline-block", className)}
    >
      {/* base line */}
      <line x1="2" y1="26" x2="30" y2="26" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
      {/* peaks (left to right) */}
      <path
        d="M2.5 26 L9 12 L14 19 L20 6 L26 16 L29.5 26"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {/* target dot above the apex peak */}
      <circle cx="20" cy="6" r="1.6" fill="currentColor" />
      <circle cx="20" cy="6" r="3.2" stroke="currentColor" strokeWidth="0.8" opacity="0.5" />
    </svg>
  );
}

/**
 * Compact "H" glyph variant — square, fits where the brand mark needs to live
 * in a small badge or favicon-sized slot. Includes a single peak ascender.
 */
export function HacktualGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("inline-block", className)}
    >
      <rect x="2" y="2" width="20" height="20" rx="4" stroke="currentColor" strokeWidth="1.4" opacity="0.4" />
      <path d="M7 18 V11 L12 6 L17 11 V18" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M7 14 H17" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
    </svg>
  );
}
