import React from "react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  companyName?: string;
  /** Smaller mark (e.g. tight spaces) */
  compact?: boolean;
  className?: string;
  /** Use on dark backgrounds: always shows the white-text version */
  inverted?: boolean;
}

/**
 * Company logo from /public/brand.
 * logo-nero.webp = original (black lettering) for light backgrounds.
 * logo-bianco.webp = same logo with white lettering for dark mode / dark bands.
 */
export function BrandLogo({
  companyName = "ITALANKA ABRASIVES",
  compact = false,
  className,
  inverted = false,
}: BrandLogoProps) {
  const size = compact ? "h-10" : "h-14";
  return (
    <span className={cn("inline-flex shrink-0 items-center select-none", className)}>
      {inverted ? (
        <img src="/brand/logo-bianco.webp" alt={companyName} className={cn(size, "w-auto")} />
      ) : (
        <>
          <img src="/brand/logo-nero.webp" alt={companyName} className={cn(size, "w-auto dark:hidden")} />
          <img src="/brand/logo-bianco.webp" alt={companyName} className={cn(size, "hidden w-auto dark:block")} />
        </>
      )}
    </span>
  );
}
