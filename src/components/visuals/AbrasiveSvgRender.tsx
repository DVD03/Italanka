import React from "react";
import { ProductVisualVariant } from "@/types";
import { cn } from "@/lib/utils";

interface AbrasiveSvgRenderProps {
  variant: ProductVisualVariant;
  imageUrl?: string;
  alt?: string;
  className?: string;
}

export function AbrasiveSvgRender({
  variant,
  imageUrl,
  alt = "Industrial Abrasive Tool",
  className,
}: AbrasiveSvgRenderProps) {
  if (imageUrl && imageUrl.trim().length > 5) {
    return (
      <div className={cn("relative flex items-center justify-center overflow-hidden", className)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={alt}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative flex items-center justify-center overflow-hidden select-none",
        className
      )}
    >
      {/* Subtle studio radial spotlight */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(220,38,38,0.16),transparent_68%)]" />

      {variant === "flap-disc" && (
        <svg viewBox="0 0 240 240" className="h-4/5 w-4/5 drop-shadow-2xl transition-transform duration-700 group-hover:rotate-12">
          <defs>
            <radialGradient id="flapCer" cx="50%" cy="50%" r="50%">
              <stop offset="20%" stopColor="#7f1d1d" />
              <stop offset="70%" stopColor="#b91c1c" />
              <stop offset="100%" stopColor="#450a0a" />
            </radialGradient>
            <linearGradient id="arborSteel" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f4f4f5" />
              <stop offset="50%" stopColor="#71717a" />
              <stop offset="100%" stopColor="#d4d4d8" />
            </linearGradient>
          </defs>
          <circle cx="120" cy="120" r="96" fill="url(#flapCer)" stroke="#ef4444" strokeWidth="1.5" strokeOpacity="0.4" />
          {Array.from({ length: 24 }).map((_, i) => {
            const angle = i * 15;
            return (
              <line
                key={angle}
                x1="120"
                y1="24"
                x2="120"
                y2="74"
                stroke="#fca5a5"
                strokeOpacity="0.38"
                strokeWidth="2"
                transform={`rotate(${angle} 120 120)`}
              />
            );
          })}
          <circle cx="120" cy="120" r="52" fill="#18181b" stroke="#3f3f46" strokeWidth="3" />
          <circle cx="120" cy="120" r="32" fill="url(#arborSteel)" />
          <circle cx="120" cy="120" r="17" fill="#09090b" stroke="#e4e4e7" strokeWidth="2" />
        </svg>
      )}

      {variant === "cutting-wheel" && (
        <svg viewBox="0 0 240 240" className="h-4/5 w-4/5 drop-shadow-2xl transition-transform duration-700 group-hover:rotate-12">
          <defs>
            <radialGradient id="cutResin" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#27272a" />
              <stop offset="75%" stopColor="#18181b" />
              <stop offset="100%" stopColor="#09090b" />
            </radialGradient>
          </defs>
          <circle cx="120" cy="120" r="98" fill="url(#cutResin)" stroke="#a1a1aa" strokeWidth="2" />
          <circle cx="120" cy="120" r="84" fill="none" stroke="#dc2626" strokeWidth="12" strokeOpacity="0.85" />
          <circle cx="120" cy="120" r="64" fill="none" stroke="#52525b" strokeDasharray="4 4" strokeWidth="1.5" />
          <circle cx="120" cy="120" r="32" fill="#d4d4d8" />
          <circle cx="120" cy="120" r="17" fill="#09090b" stroke="#f4f4f5" strokeWidth="2" />
        </svg>
      )}

      {variant === "sanding-belt" && (
        <svg viewBox="0 0 240 240" className="h-4/5 w-4/5 drop-shadow-2xl transition-transform duration-700 group-hover:scale-105">
          <defs>
            <linearGradient id="beltSurface" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#991b1b" />
              <stop offset="50%" stopColor="#dc2626" />
              <stop offset="100%" stopColor="#450a0a" />
            </linearGradient>
          </defs>
          <rect
            x="38"
            y="54"
            width="164"
            height="132"
            rx="62"
            fill="none"
            stroke="url(#beltSurface)"
            strokeWidth="26"
          />
          <rect
            x="51"
            y="67"
            width="138"
            height="106"
            rx="50"
            fill="none"
            stroke="#fca5a5"
            strokeOpacity="0.35"
            strokeWidth="2"
            strokeDasharray="6 4"
          />
          <line x1="112" y1="41" x2="128" y2="67" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="2.5" />
        </svg>
      )}

      {variant === "velcro-disc" && (
        <svg viewBox="0 0 240 240" className="h-4/5 w-4/5 drop-shadow-2xl transition-transform duration-700 group-hover:rotate-12">
          <circle cx="120" cy="120" r="96" fill="#d97706" fillOpacity="0.88" stroke="#fcd34d" strokeWidth="1.5" />
          <circle cx="120" cy="120" r="14" fill="#09090b" />
          {Array.from({ length: 8 }).map((_, i) => {
            const rad = (i * 45 * Math.PI) / 180;
            const cx = 120 + Math.cos(rad) * 58;
            const cy = 120 + Math.sin(rad) * 58;
            return <circle key={i} cx={cx} cy={cy} r="7.5" fill="#09090b" stroke="#fde68a" strokeOpacity="0.5" />;
          })}
          {Array.from({ length: 6 }).map((_, i) => {
            const rad = ((i * 60 + 22) * Math.PI) / 180;
            const cx = 120 + Math.cos(rad) * 34;
            const cy = 120 + Math.sin(rad) * 34;
            return <circle key={i} cx={cx} cy={cy} r="5.5" fill="#09090b" />;
          })}
        </svg>
      )}

      {variant === "fiber-disc" && (
        <svg viewBox="0 0 240 240" className="h-4/5 w-4/5 drop-shadow-2xl transition-transform duration-700 group-hover:rotate-12">
          <circle cx="120" cy="120" r="96" fill="#991b1b" stroke="#f87171" strokeWidth="1.5" />
          <circle cx="120" cy="120" r="72" fill="none" stroke="#fca5a5" strokeOpacity="0.2" strokeWidth="1" />
          <circle cx="120" cy="120" r="16" fill="#09090b" stroke="#e4e4e7" strokeWidth="1.5" />
          <line x1="98" y1="120" x2="142" y2="120" stroke="#09090b" strokeWidth="4" />
          <line x1="120" y1="98" x2="120" y2="142" stroke="#09090b" strokeWidth="4" />
        </svg>
      )}

      {variant === "non-woven-wheel" && (
        <svg viewBox="0 0 240 240" className="h-4/5 w-4/5 drop-shadow-2xl transition-transform duration-700 group-hover:rotate-6">
          <circle cx="120" cy="120" r="92" fill="#7c2d12" stroke="#fb923c" strokeOpacity="0.5" strokeWidth="2" />
          <circle cx="120" cy="120" r="76" fill="none" stroke="#fdba74" strokeDasharray="3 5" strokeOpacity="0.4" strokeWidth="18" />
          <circle cx="120" cy="120" r="32" fill="#27272a" stroke="#a1a1aa" strokeWidth="2" />
          <circle cx="120" cy="120" r="16" fill="#09090b" />
          <rect x="117" y="99" width="6" height="8" fill="#09090b" />
          <rect x="117" y="133" width="6" height="8" fill="#09090b" />
        </svg>
      )}

      {variant === "diamond-blade" && (
        <svg viewBox="0 0 240 240" className="h-4/5 w-4/5 drop-shadow-2xl transition-transform duration-700 group-hover:rotate-12">
          <circle cx="120" cy="120" r="96" fill="#a1a1aa" stroke="#f4f4f5" strokeWidth="2" />
          <circle cx="120" cy="120" r="82" fill="#27272a" stroke="#dc2626" strokeWidth="3" />
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = i * 30;
            return (
              <g key={angle} transform={`rotate(${angle} 120 120)`}>
                <line x1="120" y1="22" x2="120" y2="39" stroke="#09090b" strokeWidth="4" />
                <circle cx="120" cy="54" r="4" fill="#09090b" />
              </g>
            );
          })}
          <circle cx="120" cy="120" r="16" fill="#09090b" stroke="#ffffff" strokeWidth="2" />
        </svg>
      )}

      {variant === "backing-pad" && (
        <svg viewBox="0 0 240 240" className="h-4/5 w-4/5 drop-shadow-2xl transition-transform duration-700 group-hover:rotate-12">
          <circle cx="120" cy="120" r="94" fill="#18181b" stroke="#dc2626" strokeWidth="3" />
          {Array.from({ length: 16 }).map((_, i) => (
            <line
              key={i}
              x1="120"
              y1="32"
              x2="120"
              y2="86"
              stroke="#dc2626"
              strokeOpacity="0.65"
              strokeWidth="3"
              transform={`rotate(${i * 22.5} 120 120)`}
            />
          ))}
          <circle cx="120" cy="120" r="28" fill="#52525b" stroke="#e4e4e7" strokeWidth="2" />
          <circle cx="120" cy="120" r="12" fill="#09090b" />
        </svg>
      )}
    </div>
  );
}
