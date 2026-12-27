import { useId } from "react";

export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" fill="none">
      <path d="M8 8h15l10 12-10 12H8l10-12L8 8Z" fill="currentColor" />
      <path d="m6 13 6 7-6 7" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
}

/** Decorative woven chevrons. Text and controls always sit on solid surfaces. */
export function ChevronPattern({ className = "" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg className={className} aria-hidden="true" width="100%" height="100%">
      <defs>
        <pattern id={id} width="48" height="32" patternUnits="userSpaceOnUse">
          <path
            d="M-24 0 0 16 -24 32 M0 0 24 16 0 32 M24 0 48 16 24 32 M48 0 72 16 48 32"
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
