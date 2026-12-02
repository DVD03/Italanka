"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  LayoutDashboard,
  Menu,
  ShoppingCart,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { DivisionGlyph } from "@/components/divisions/DivisionGlyph";
import { ScrollProgress } from "@/components/motion/Motion";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { useApp } from "@/context/AppProviders";
import { Category } from "@/types";
import { cn, tText } from "@/lib/utils";

interface NavbarProps {
  companyName?: string;
  categories?: Category[];
}

export function Navbar({ companyName = "ITALANKA ABRASIVES", categories = [] }: NavbarProps) {
  const pathname = usePathname();
  const { locale, setLocale, ui, cartTotalBoxes, setIsCartOpen } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMegaOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  const divisionsLabel = locale === "it" ? "DIVISIONI" : "DIVISIONS";

  const navLinks = [
    { href: "/", label: ui.navHome },
    { href: "/divisions", label: divisionsLabel, mega: true },
    { href: "/products", label: ui.navProducts },
    { href: "/promotions", label: ui.navPromotions },
    { href: "/about", label: ui.navAbout },
    { href: "/contact", label: ui.navContact },
    { href: "/careers", label: ui.navCareers },
  ];

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  const openMega = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setMegaOpen(true);
  };
  const scheduleCloseMega = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setMegaOpen(false), 140);
  };

  return (
    <>
      <ScrollProgress />
      <header
        className={cn(
          "glass-header fixed inset-x-0 top-0 z-50 border-b transition-all duration-300",
          scrolled
            ? "border-[var(--border-subtle)] shadow-[0_8px_30px_-18px_rgba(17,17,20,0.25)]"
            : "border-transparent"
        )}
      >
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="shrink-0 focus:outline-none" aria-label="Home">
            <BrandLogo companyName={companyName} />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-1 xl:flex">
            {navLinks.map((item) => {
              const active = isActive(item.href);
              return (
                <div
                  key={item.href}
                  className="relative"
                  onMouseEnter={item.mega ? openMega : undefined}
                  onMouseLeave={item.mega ? scheduleCloseMega : undefined}
                >
                  <Link
                    href={item.href}
                    className={cn(
                      "relative inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-2 text-[11.5px] font-bold uppercase tracking-[0.14em] transition-colors",
                      active
                        ? "text-red-600"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    {item.label}
                    {item.mega && (
                      <ChevronDown
                        className={cn(
                          "h-3.5 w-3.5 transition-transform duration-300",
                          megaOpen && "rotate-180"
                        )}
                      />
                    )}
                    {active && (
                      <motion.span
                        layoutId="nav-underline"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-red-600"
                      />
                    )}
                  </Link>
                </div>
              );
            })}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <Link
              href="/admin"
              className="hidden items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-[11px] font-bold uppercase tracking-widest text-[var(--text-secondary)] transition hover:bg-[var(--bg-soft)] hover:text-red-600 md:inline-flex xl:hidden 2xl:inline-flex"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span>{ui.navAdmin}</span>
            </Link>

            <Link
              href="/auth/signin"
              className="hidden whitespace-nowrap rounded-full px-3 py-2 text-[11px] font-bold uppercase tracking-widest text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] 2xl:inline-flex"
            >
              {ui.signIn}
            </Link>

            <Link
              href="/auth/signup"
              className="btn-shine hidden items-center gap-1 whitespace-nowrap rounded-full bg-red-600 px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-white shadow-glow transition hover:bg-red-700 sm:inline-flex"
            >
              <span>{ui.freeSignup}</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>

            <div className="hidden items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-soft)] p-0.5 sm:flex">
              {(["en", "it"] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLocale(lang)}
                  className={cn(
                    "relative rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest transition",
                    locale === lang
                      ? "text-[var(--text-primary)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  )}
                >
                  {locale === lang && (
                    <motion.span
                      layoutId="lang-pill"
                      className="absolute inset-0 rounded-full bg-white shadow-soft"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative">{lang}</span>
                </button>
              ))}
            </div>

            <ThemeToggle />

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Open cart"
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-white text-[var(--text-primary)] transition hover:border-red-300 hover:text-red-600"
            >
              <ShoppingCart className="h-4 w-4" />
              <AnimatePresence>
                {cartTotalBoxes > 0 && (
                  <motion.span
                    key={cartTotalBoxes}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 22 }}
                    className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white ring-2 ring-white"
                  >
                    {cartTotalBoxes}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-white text-[var(--text-primary)] xl:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Divisions mega menu */}
        <AnimatePresence>
          {megaOpen && categories.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onMouseEnter={openMega}
              onMouseLeave={scheduleCloseMega}
              className="absolute inset-x-0 top-full hidden border-b border-[var(--border-subtle)] bg-white shadow-lift xl:block"
            >
              <div className="mx-auto grid max-w-7xl grid-cols-12 gap-8 px-8 py-8">
                <div className="col-span-3 flex flex-col justify-between rounded-3xl bg-[var(--bg-soft)] p-6">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-red-600">
                      {ui.divisionsEyebrow}
                    </p>
                    <p className="mt-3 text-xl font-black uppercase leading-tight tracking-tight">
                      {ui.divisionsTitle}
                    </p>
                    <p className="mt-3 font-body text-sm leading-relaxed text-[var(--text-secondary)]">
                      {locale === "it"
                        ? "Otto divisioni specializzate per ogni fase della lavorazione dei metalli e delle superfici."
                        : "Specialised divisions covering every stage of metal and surface processing."}
                    </p>
                  </div>
                  <Link
                    href="/divisions"
                    className="mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-red-600"
                  >
                    <span className="link-underline">
                      {locale === "it" ? "Tutte le divisioni" : "All divisions"}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className="col-span-9 grid grid-cols-2 gap-2 lg:grid-cols-3">
                  {categories.map((cat, i) => (
                    <motion.div
                      key={cat.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03, duration: 0.3 }}
                    >
                      <Link
                        href={`/divisions/${cat.slug}`}
                        className="group flex items-start gap-3 rounded-2xl p-3 transition hover:bg-[var(--bg-soft)]"
                      >
                        <DivisionGlyph
                          style={cat.visualStyle}
                          className="h-11 w-11 shrink-0 transition-transform duration-500 group-hover:rotate-[24deg]"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[var(--text-primary)] transition group-hover:text-red-600">
                            {tText(cat.name, locale)}
                          </p>
                          <p className="line-clamp-1 font-body text-xs text-[var(--text-secondary)]">
                            {tText(cat.subtitle, locale)}
                          </p>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-[89] bg-black/30 backdrop-blur-sm xl:hidden"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              className="fixed inset-y-0 right-0 z-[90] flex w-full max-w-md flex-col overflow-y-auto bg-[var(--bg-canvas)] px-6 py-6 shadow-2xl xl:hidden"
            >
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-5">
                <BrandLogo companyName={companyName} />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="mt-6 flex flex-col gap-1">
                {navLinks.map((item, i) => (
                  <motion.div
                    key={item.href}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 + i * 0.04 }}
                  >
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center justify-between rounded-2xl px-4 py-3 text-lg font-black uppercase tracking-tight transition",
                        isActive(item.href)
                          ? "bg-red-50 text-red-600"
                          : "text-[var(--text-primary)] hover:bg-[var(--bg-soft)]"
                      )}
                    >
                      {item.label}
                      <ChevronRight className="h-4 w-4 opacity-40" />
                    </Link>
                  </motion.div>
                ))}
              </nav>

              <div className="mt-6 flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] p-4">
                <span className="flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)]">
                  <ThemeToggle className="h-9 w-9" />
                  Language / Lingua
                </span>
                <div className="flex gap-2">
                  {(["en", "it"] as const).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setLocale(lang)}
                      className={cn(
                        "rounded-full px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest",
                        locale === lang
                          ? "bg-red-600 text-white"
                          : "border border-[var(--border-subtle)] text-[var(--text-secondary)]"
                      )}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-auto grid grid-cols-1 gap-3 pt-8">
                <Link
                  href="/admin"
                  className="flex items-center justify-center gap-2 rounded-full border border-red-200 bg-red-50 py-3.5 text-xs font-bold uppercase tracking-widest text-red-600"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>{ui.navAdmin}</span>
                </Link>
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href="/auth/signin"
                    className="flex items-center justify-center rounded-full border border-[var(--border-subtle)] py-3.5 text-xs font-bold uppercase tracking-widest"
                  >
                    {ui.signIn}
                  </Link>
                  <Link
                    href="/auth/signup"
                    className="flex items-center justify-center rounded-full bg-red-600 py-3.5 text-xs font-bold uppercase tracking-widest text-white"
                  >
                    {ui.freeSignup}
                  </Link>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
