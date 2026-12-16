import { cn } from "@/lib/utils";

/** Pilote brand: the Fedelo Studio "F." mark, taken as-is from
 *  fedelo.studio.website/assets/brand/fedelo-mark.svg (never redrawn).
 *  Body paths use `currentColor`, the dot keeps the studio orange. */

const MARK_W = 135.884;
const MARK_H = 136;

function MarkPaths() {
  return (
    <>
      <path
        d="M21.2704 135.988C23.5433 135.988 25.3649 134.14 25.5815 131.878C27.5161 111.673 43.5663 95.6232 63.7708 93.6886C66.0333 93.472 67.8814 91.6504 67.8814 89.3775V72.1083C67.8814 69.835 66.0337 67.9794 63.7645 68.1151C29.4602 70.1662 2.05015 97.5762 0.00694642 131.872C-0.12822 134.141 1.72721 135.988 4.00007 135.988H21.2704Z"
        fill="currentColor"
      />
      <path
        d="M134.099 0C135.082 0 135.878 0.796602 135.878 1.77926C135.878 14.8814 125.257 25.5027 112.155 25.5027H42.3832C34.3881 25.5027 27.7006 31.0004 25.8782 38.4214C25.3362 40.6287 23.545 42.4984 21.2721 42.4984H4.00007C1.72721 42.4984 -0.136175 40.6502 0.0804479 38.3877C2.14456 16.8291 20.2787 0 42.3832 0H134.099Z"
        fill="currentColor"
      />
      <path
        d="M118.885 136C128.273 136 135.884 128.389 135.884 119.001C135.884 109.613 128.273 102.002 118.885 102.002C109.497 102.002 101.886 109.613 101.886 119.001C101.886 128.389 109.497 136 118.885 136Z"
        fill="#ff4a1c"
      />
    </>
  );
}

interface BrandMarkProps {
  /** Height in pixels. */
  size?: number;
  className?: string;
  /** Kept for backward compatibility with older call sites. */
  variant?: "compact" | "full";
}

export function BrandMark({ size = 28, className }: BrandMarkProps) {
  return (
    <svg
      width={(size * MARK_W) / MARK_H}
      height={size}
      viewBox={`0 0 ${MARK_W} ${MARK_H}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <MarkPaths />
    </svg>
  );
}

interface BrandWordmarkProps {
  className?: string;
  /** Height of the mark in pixels; the name follows at the same cap height. */
  height?: number;
  title?: string;
}

/** F. mark + product name, set in Strawford Medium. */
export function BrandWordmark({ className, height = 18, title = "Pilote" }: BrandWordmarkProps) {
  return (
    <span
      className={cn("inline-flex shrink-0 items-center font-medium leading-none", className)}
      style={{ gap: Math.round(height * 0.5), fontSize: Math.round(height * 1.05) }}
      role="img"
      aria-label={title}
    >
      <BrandMark size={height} />
      <span aria-hidden="true">{title}</span>
    </span>
  );
}

interface BrandLogoLoaderProps {
  height?: number;
  className?: string;
}

/** Loading state: the wordmark paints itself left to right.
 *  Honors prefers-reduced-motion (see globals.css). */
export function BrandLogoLoader({ height = 36, className }: BrandLogoLoaderProps) {
  return (
    <div
      className={cn("brand-logo-loader relative inline-grid", className)}
      role="status"
      aria-label="Chargement"
    >
      <BrandWordmark height={height} className="brand-logo-base col-start-1 row-start-1" />
      <BrandWordmark height={height} className="brand-logo-fill col-start-1 row-start-1" />
    </div>
  );
}
