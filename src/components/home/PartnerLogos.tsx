"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";

interface PartnerLogosProps {
  eyebrow: string;
}

export function PartnerLogos({ eyebrow }: PartnerLogosProps) {
  return (
    <section className="relative overflow-hidden bg-[#111114] py-20 text-white">
      <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[900px] -translate-x-1/2 rounded-full bg-red-600/25 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:56px_56px]" />
      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-[11px] font-black uppercase tracking-[0.42em] text-red-400">
            {eyebrow}
          </p>
          <span className="hidden sm:inline-block font-mono text-[10px] font-bold uppercase tracking-[0.28em] text-zinc-400">
            Authorized European &amp; Global Supply
          </span>
        </div>

        {/* Architectural open-grid wordmark strip (no generic boxes) */}
        <div className="mt-12 grid grid-cols-2 items-stretch gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {/* 1. GECAM */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35 }}
            className="flex items-center justify-center"
          >
            <Link
              href="/products?brand=GECAM"
              aria-label="GECAM Industrial Machines & Satin Finishing"
              className="group flex w-full flex-col items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-5 transition-all duration-300 hover:-translate-y-1 hover:border-red-500/60 hover:bg-white/[0.08]"
            >
              <svg viewBox="0 0 160 38" className="h-8 w-auto text-white" fill="none">
                <path
                  d="M8 27L16 11H30L27 16H19L16 22H23L20 27H8Z"
                  className="fill-red-600 transition-transform duration-300 group-hover:translate-x-0.5"
                />
                <text
                  x="36"
                  y="27"
                  fill="currentColor"
                  fontFamily="var(--font-outfit), sans-serif"
                  fontWeight="900"
                  fontStyle="italic"
                  fontSize="24"
                  letterSpacing="2"
                >
                  GECAM
                </text>
              </svg>
              <span className="text-center font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-300 transition-colors duration-300 group-hover:text-red-300">
                Italy — Satin Systems
              </span>
            </Link>
          </motion.div>

          {/* 2. DEERFOS */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, delay: 0.05 }}
            className="flex items-center justify-center"
          >
            <Link
              href="/products?brand=DEERFOS"
              aria-label="DEERFOS Coated Abrasives"
              className="group flex w-full flex-col items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-5 transition-all duration-300 hover:-translate-y-1 hover:border-red-500/60 hover:bg-white/[0.08]"
            >
              <svg viewBox="0 0 180 38" className="h-8 w-auto text-white" fill="none">
                <polygon
                  points="10,28 19,10 26,10 17,28"
                  fill="currentColor"
                />
                <polygon
                  points="20,28 29,10 35,10 26,28"
                  className="fill-red-600"
                />
                <text
                  x="41"
                  y="27"
                  fill="currentColor"
                  fontFamily="var(--font-outfit), sans-serif"
                  fontWeight="900"
                  fontSize="22"
                  letterSpacing="2.5"
                >
                  DEERFOS
                </text>
              </svg>
              <span className="text-center font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-300 transition-colors duration-300 group-hover:text-red-300">
                Coated Grain Tech
              </span>
            </Link>
          </motion.div>

          {/* 3. BINIC */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, delay: 0.1 }}
            className="flex items-center justify-center"
          >
            <Link
              href="/products?brand=BINIC"
              aria-label="BINIC Diamond & Cutting Tools"
              className="group flex w-full flex-col items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-5 transition-all duration-300 hover:-translate-y-1 hover:border-red-500/60 hover:bg-white/[0.08]"
            >
              <svg viewBox="0 0 150 38" className="h-8 w-auto text-white" fill="none">
                <rect
                  x="10"
                  y="11"
                  width="16"
                  height="16"
                  transform="rotate(45 18 19)"
                  stroke="currentColor"
                  strokeWidth="2.6"
                />
                <circle cx="18" cy="19" r="3.2" className="fill-red-600" />
                <text
                  x="38"
                  y="27"
                  fill="currentColor"
                  fontFamily="var(--font-outfit), sans-serif"
                  fontWeight="900"
                  fontSize="23"
                  letterSpacing="4"
                >
                  BINIC
                </text>
              </svg>
              <span className="text-center font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-300 transition-colors duration-300 group-hover:text-red-300">
                Laser Diamond Matrix
              </span>
            </Link>
          </motion.div>

          {/* 4. SANDCHAMP */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, delay: 0.15 }}
            className="flex items-center justify-center"
          >
            <Link
              href="/products?brand=SANDCHAMP"
              aria-label="SANDCHAMP Film & Orbital Discs"
              className="group flex w-full flex-col items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-5 transition-all duration-300 hover:-translate-y-1 hover:border-red-500/60 hover:bg-white/[0.08]"
            >
              <svg viewBox="0 0 210 38" className="h-8 w-auto text-white" fill="none">
                <circle cx="19" cy="19" r="9.5" stroke="currentColor" strokeWidth="2.4" />
                <circle cx="19" cy="19" r="3" className="fill-red-600" />
                <text
                  x="36"
                  y="26"
                  fill="currentColor"
                  fontFamily="var(--font-outfit), sans-serif"
                  fontWeight="800"
                  fontSize="19"
                  letterSpacing="2.2"
                >
                  SANDCHAMP
                </text>
              </svg>
              <span className="text-center font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-300 transition-colors duration-300 group-hover:text-red-300">
                Film &amp; Orbital
              </span>
            </Link>
          </motion.div>

          {/* 5. KLINGSPOR */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, delay: 0.2 }}
            className="flex items-center justify-center"
          >
            <Link
              href="/products"
              aria-label="KLINGSPOR Industrial Abrasives"
              className="group flex w-full flex-col items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-5 transition-all duration-300 hover:-translate-y-1 hover:border-red-500/60 hover:bg-white/[0.08]"
            >
              <svg viewBox="0 0 200 38" className="h-8 w-auto text-white" fill="none">
                <path
                  d="M8 10H26V14H8V10ZM8 17H22V21H8V17ZM8 24H26V28H8V24Z"
                  className="fill-red-600"
                />
                <text
                  x="34"
                  y="26"
                  fill="currentColor"
                  fontFamily="var(--font-outfit), sans-serif"
                  fontWeight="900"
                  fontSize="19"
                  letterSpacing="2"
                >
                  KLINGSPOR
                </text>
              </svg>
              <span className="text-center font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-300 transition-colors duration-300 group-hover:text-red-300">
                Bonded &amp; Belts
              </span>
            </Link>
          </motion.div>

          {/* 6. MIRKA */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, delay: 0.25 }}
            className="flex items-center justify-center"
          >
            <Link
              href="/products"
              aria-label="MIRKA Surface Finishing"
              className="group flex w-full flex-col items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-5 transition-all duration-300 hover:-translate-y-1 hover:border-red-500/60 hover:bg-white/[0.08]"
            >
              <svg viewBox="0 0 155 38" className="h-8 w-auto text-white" fill="none">
                <text
                  x="12"
                  y="27"
                  fill="currentColor"
                  fontFamily="var(--font-outfit), sans-serif"
                  fontWeight="900"
                  fontSize="24"
                  letterSpacing="3.5"
                >
                  MIRKA
                </text>
                <rect x="12" y="31" width="44" height="2.5" className="fill-red-600 transition-all duration-300 group-hover:w-[116px]" />
              </svg>
              <span className="text-center font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-300 transition-colors duration-300 group-hover:text-red-300">
                Dust-Free Systems
              </span>
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
