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
 * Explicit intrinsic dimensions prevent layout shift when opening drawers.
 */
export function BrandLogo({
  companyName = "ITALANKA ABRASIVES",
  compact = false,
  className,
  inverted = false,
}: BrandLogoProps) {
  const size = compact ? "h-9" : "h-12";
  return (
    <span className={cn("inline-flex shrink-0 items-center select-none", className)}>
      {inverted ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src="/brand/logo-dark.webp"
          alt={companyName}
          width={600}
          height={203}
          decoding="sync"
          className={cn(size, "w-auto")}
        />
      ) : (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/logo-light.webp"
            alt={companyName}
            width={600}
            height={203}
            decoding="sync"
            className={cn(size, "w-auto dark:hidden")}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/logo-dark.webp"
            alt={companyName}
            width={600}
            height={203}
            decoding="sync"
            className={cn(size, "hidden w-auto dark:block")}
          />
        </>
      )}
    </span>
  );
}
