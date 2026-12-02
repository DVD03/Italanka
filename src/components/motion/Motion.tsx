"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  type Variants,
} from "framer-motion";
import { cn } from "@/lib/utils";

export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Fades and slides its children in once they scroll into view. */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 28,
  x = 0,
  duration = 0.7,
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  x?: number;
  duration?: number;
  as?: "div" | "section" | "li" | "span";
}) {
  const reduce = useReducedMotion();
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      initial={reduce ? false : { opacity: 0, y, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration, delay, ease: EASE_OUT }}
    >
      {children}
    </Comp>
  );
}

const staggerParent: Variants = {
  hidden: {},
  show: (stagger: number = 0.08) => ({
    transition: { staggerChildren: stagger, delayChildren: 0.05 },
  }),
};

export const staggerChild: Variants = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_OUT } },
};

/** Parent that staggers the entrance of <StaggerItem> children. */
export function Stagger({
  children,
  className,
  stagger = 0.08,
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
}) {
  return (
    <motion.div
      className={className}
      variants={staggerParent}
      custom={stagger}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.1 }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div className={className} variants={staggerChild}>
      {children}
    </motion.div>
  );
}

/**
 * Counts up to the numeric part of `value` (e.g. "1,250+", "15+", "$3,380.26")
 * when scrolled into view, keeping any prefix/suffix text.
 */
export function CountUp({
  value,
  className,
  duration = 1.6,
}: {
  value: string | number;
  className?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const text = String(value);
  const match = text.match(/^([^0-9]*)([0-9][0-9,]*(?:\.[0-9]+)?)(.*)$/);
  const [display, setDisplay] = useState(match ? `${match[1]}0${match[3]}` : text);
  const mv = useMotionValue(0);

  useEffect(() => {
    if (!match) {
      setDisplay(text);
      return;
    }
    if (!inView) return;
    const [, prefix, numStr, suffix] = match;
    const target = parseFloat(numStr.replace(/,/g, ""));
    const decimals = numStr.includes(".") ? numStr.split(".")[1].length : 0;
    const useCommas = numStr.includes(",") || target >= 1000;
    const controls = animate(mv, target, {
      duration,
      ease: EASE_OUT,
      onUpdate: (v) => {
        const formatted = useCommas
          ? v.toLocaleString("en-US", {
              minimumFractionDigits: decimals,
              maximumFractionDigits: decimals,
            })
          : v.toFixed(decimals);
        setDisplay(`${prefix}${formatted}${suffix}`);
      },
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, text]);

  return (
    <span ref={ref} className={cn("relative inline-block tabular-nums", className)}>
      <span className="invisible select-none">{text}</span>
      <span aria-hidden className="absolute inset-0">
        {display}
      </span>
    </span>
  );
}

/** Thin crimson progress bar pinned to the top of the viewport. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });
  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-red-500 via-red-600 to-red-800"
    />
  );
}

/** Standard page header used by inner storefront pages (renders immediately without fade/blur flash). */
export function PageHero({
  title,
  subtitle,
  children,
  breadcrumb,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
  breadcrumb?: React.ReactNode;
}) {
  return (
    <section className="ink-band relative overflow-hidden px-6 pb-16 pt-16 sm:pt-20">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-red-700 via-red-500 to-red-700" />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-48 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-red-600/25 blur-3xl"
      />
      <div className="relative z-10 mx-auto max-w-4xl text-center">
        {breadcrumb && (
          <div className="mb-5 flex justify-center">
            {breadcrumb}
          </div>
        )}
        <h1 className="bg-gradient-to-b from-white to-zinc-300 bg-clip-text text-4xl font-black uppercase leading-[1.02] tracking-tight text-transparent sm:text-6xl">
          {title}
        </h1>
        <div
          aria-hidden
          className="mx-auto mt-6 h-1 w-16 rounded-full bg-red-600"
        />
        {subtitle && (
          <p className="mx-auto mt-6 max-w-2xl font-body text-base leading-relaxed text-zinc-300 sm:text-lg">
            {subtitle}
          </p>
        )}
        {children && <div>{children}</div>}
      </div>
    </section>
  );
}

/**
 * Full-width page section. Pages alternate tone "a" (white) and tone "b"
 * (soft crimson tint) so each part of a page reads as its own block.
 */
export function Band({
  tone = "a",
  id,
  className,
  innerClassName,
  children,
}: {
  tone?: "a" | "b";
  id?: string;
  className?: string;
  innerClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className={cn(tone === "a" ? "band-a" : "band-b", "relative py-16 sm:py-20", className)}
    >
      <div className={cn("mx-auto max-w-7xl px-6 lg:px-8", innerClassName)}>{children}</div>
    </section>
  );
}
