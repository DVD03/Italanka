"use client";

import React from "react";
import { CategoryVisualStyle } from "@/types";
import { cn } from "@/lib/utils";

const RED = "#c8102e";
const INK = "#1d1e23";
const STEEL = "#c9ccd3";

function Shape({ style }: { style: CategoryVisualStyle }) {
  switch (style) {
    case "crimson-disc":
    case "silicon-emerald":
      // Flap disc — overlapping flaps
      return (
        <g>
          <circle cx="32" cy="32" r="24" fill={RED} />
          {Array.from({ length: 16 }).map((_, i) => (
            <path
              key={i}
              d="M32 8 L35 20 L32 20 Z"
              fill="#fff"
              fillOpacity={style === "silicon-emerald" ? 0.45 : 0.3}
              transform={`rotate(${i * 22.5} 32 32)`}
            />
          ))}
          <circle cx="32" cy="32" r="11" fill={INK} />
          <circle cx="32" cy="32" r="5" fill={STEEL} />
        </g>
      );
    case "zirconia-blue":
      // Cutting / grinding wheel
      return (
        <g>
          <circle cx="32" cy="32" r="24" fill={INK} />
          <circle cx="32" cy="32" r="20.5" fill="none" stroke={RED} strokeWidth="4" />
          <circle cx="32" cy="32" r="14" fill="none" stroke="#fff" strokeOpacity="0.25" strokeDasharray="2 2" />
          <circle cx="32" cy="32" r="7" fill={STEEL} />
          <circle cx="32" cy="32" r="3.5" fill={INK} />
        </g>
      );
    case "belt-titanium":
      // Endless belt
      return (
        <g>
          <rect x="9" y="18" width="46" height="28" rx="14" fill="none" stroke={INK} strokeWidth="7" />
          <rect x="9" y="18" width="46" height="28" rx="14" fill="none" stroke={RED} strokeWidth="2.5" strokeDasharray="3 3" />
          <circle cx="23" cy="32" r="5" fill={STEEL} />
          <circle cx="41" cy="32" r="5" fill={STEEL} />
        </g>
      );
    case "ceramic-amber":
      // Velcro / fibre disc with holes
      return (
        <g>
          <circle cx="32" cy="32" r="24" fill={RED} />
          {Array.from({ length: 8 }).map((_, i) => (
            <circle
              key={i}
              cx="32"
              cy="16"
              r="2.6"
              fill="#fff"
              transform={`rotate(${i * 45} 32 32)`}
            />
          ))}
          <circle cx="32" cy="32" r="3" fill="#fff" />
        </g>
      );
    case "nonwoven-copper":
      // Non-woven wheel — fibrous rings
      return (
        <g>
          <circle cx="32" cy="32" r="24" fill="#3a3b42" />
          {[21, 17, 13].map((r) => (
            <circle key={r} cx="32" cy="32" r={r} fill="none" stroke={RED} strokeOpacity="0.85" strokeWidth="1.4" strokeDasharray="1.5 2.5" />
          ))}
          <circle cx="32" cy="32" r="7" fill={STEEL} />
        </g>
      );
    case "diamond-silver":
      // Segmented diamond blade
      return (
        <g>
          <circle cx="32" cy="32" r="18" fill={STEEL} />
          {Array.from({ length: 12 }).map((_, i) => (
            <rect
              key={i}
              x="28.5"
              y="6"
              width="7"
              height="7"
              rx="1"
              fill={RED}
              transform={`rotate(${i * 30} 32 32)`}
            />
          ))}
          <circle cx="32" cy="32" r="6" fill={INK} />
        </g>
      );
    case "pad-graphite":
    default:
      // Backing pad on spindle
      return (
        <g>
          <ellipse cx="32" cy="38" rx="24" ry="9" fill={INK} />
          <ellipse cx="32" cy="34" rx="24" ry="9" fill="#3a3b42" />
          <ellipse cx="32" cy="34" rx="16" ry="5.5" fill={RED} />
          <rect x="29" y="10" width="6" height="22" rx="2" fill={STEEL} />
        </g>
      );
  }
}

/** Monochrome + crimson icon that represents a product division. */
export function DivisionGlyph({
  style,
  className,
  framed = true,
}: {
  style: CategoryVisualStyle;
  className?: string;
  framed?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center",
        framed && "rounded-2xl border border-[var(--border-subtle)] bg-white shadow-soft",
        className
      )}
    >
      <svg viewBox="0 0 64 64" className={framed ? "h-[72%] w-[72%]" : "h-full w-full"} aria-hidden>
        <Shape style={style} />
      </svg>
    </span>
  );
}

/** Large division visual: photo when available, with the glyph as a graceful fallback. */
export function DivisionVisual({
  style,
  imageUrl,
  alt,
  className,
}: {
  style: CategoryVisualStyle;
  imageUrl?: string;
  alt: string;
  className?: string;
}) {
  const [imgFailed, setImgFailed] = React.useState(false);
  const showPhoto = Boolean(imageUrl) && !imgFailed;

  return (
    <div className={cn("relative overflow-hidden bg-[var(--bg-soft)]", className)}>
      {!showPhoto && (
        <>
          <div className="dot-grid absolute inset-0 opacity-60" />
          <div className="absolute inset-0 flex items-center justify-center">
            <DivisionGlyph
              style={style}
              framed={false}
              className="h-1/2 w-1/2 opacity-90 drop-shadow-xl"
            />
          </div>
        </>
      )}
      {showPhoto && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 h-full w-full object-cover text-transparent transition-transform duration-700 ease-out group-hover:scale-105"
        />
      )}
    </div>
  );
}
