"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Menu,
  ShoppingCart,
  UserRound,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { DivisionGlyph } from "@/components/divisions/DivisionGlyph";
import { ScrollProgress } from "@/components/motion/Motion";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { CurrencySelect } from "@/components/layout/CurrencySelect";
import { useApp } from "@/context/AppProviders";
import { Category } from "@/types";
import { cn, tText } from "@/lib/utils";

interface NavbarProps {
  companyName?: string;
  categories?: Category[];
}

export function Navbar({ companyName = "ITALANKA ABRASIVES", categories = [] }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { locale, setLocale, ui, cartTotalBoxes, setIsCartOpen, customer } = useApp();
  const firstName = customer?.name.split(" ")[0] ?? "";
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const drawerScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Eagerly prefetch main routes so mobile drawer navigation is instant with zero loading flash
  useEffect(() => {
    const routes = [
      "/",
      "/divisions",
      "/products",
      "/promotions",
      "/about",
      "/contact",
      "/careers",
      "/auth/signin",
      "/auth/signup",
    ];
    routes.forEach((r) => {
      try {
        router.prefetch(r);
      } catch {
        // Ignore prefetch errors
      }
    });
  }, [router]);

  useEffect(() => {
    setMegaOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  // Lock background scroll and ensure drawer starts at scrollTop = 0 every time it opens
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
      if (drawerScrollRef.current) {
        drawerScrollRef.current.scrollTop = 0;
      }
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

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
          "glass-header fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300",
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
                      <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-red-600" />
                    )}
                  </Link>
                </div>
              );
            })}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {customer ? (
              <Link
                href="/account"
                className="hidden max-w-[180px] items-center gap-2 whitespace-nowrap rounded-full border border-[var(--border-subtle)] bg-[var(--bg-soft)] py-1.5 pl-1.5 pr-3.5 text-[11px] font-bold uppercase tracking-wider text-[var(--text-primary)] transition hover:border-red-300 sm:inline-flex"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-600 text-[11px] text-white">
                  {firstName.charAt(0) || <UserRound className="h-3.5 w-3.5" />}
                </span>
                <span className="truncate">{firstName || "Account"}</span>
              </Link>
            ) : (
              <>
                <Link
                  href="/auth/signin"
                  className="hidden whitespace-nowrap rounded-full px-3 py-2 text-[11px] font-bold uppercase tracking-widest text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] 2xl:inline-flex"
                >
                  {ui.signIn}
                </Link>

                <Link
                  href="/auth/signup"
                  className="hidden items-center gap-1 whitespace-nowrap rounded-full bg-red-600 px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-white transition hover:bg-red-700 sm:inline-flex"
                >
                  <span>{ui.freeSignup}</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </>
            )}

            <CurrencySelect className="hidden md:inline-flex" />

            <div className="hidden items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-soft)] p-0.5 sm:flex">
              {(["en", "it"] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLocale(lang)}
                  className={cn(
                    "relative rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest transition",
                    locale === lang
                      ? "bg-white text-[var(--text-primary)] shadow-soft"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  )}
                >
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
              {cartTotalBoxes > 0 && (
                <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                  {cartTotalBoxes}
                </span>
              )}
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
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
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
                  {categories.map((cat) => (
                    <div key={cat.id}>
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
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile drawer: always mounted on <xl for zero-lag open, zero item jumping, and no blur flash */}
      <div
        aria-hidden={!mobileOpen}
        className={cn(
          "fixed inset-0 z-[90] xl:hidden transition-opacity duration-200",
          mobileOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        )}
      >
        {/* Clean dim backdrop (no backdrop-blur to prevent blur flash on route switch) */}
        <div
          onClick={() => setMobileOpen(false)}
          className="absolute inset-0 bg-black/45"
        />

        {/* Slide-in panel */}
        <aside
          className={cn(
            "absolute right-0 top-0 flex h-[100dvh] w-full max-w-sm flex-col bg-[var(--bg-canvas)] px-5 py-5 shadow-2xl transition-transform duration-200 ease-out will-change-transform",
            mobileOpen ? "translate-x-0" : "translate-x-full"
          )}
        >
          {/* Fixed top bar inside drawer */}
          <div className="flex shrink-0 items-center justify-between border-b border-[var(--border-subtle)] pb-4">
            <BrandLogo companyName={companyName} compact />
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-primary)]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Static aligned nav list (zero per-item stagger or horizontal offset) */}
          <div ref={drawerScrollRef} className="flex-1 overflow-y-auto py-4">
            <nav className="flex flex-col gap-1">
              {navLinks.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center justify-between rounded-2xl px-4 py-2.5 text-base font-black uppercase tracking-tight transition-colors",
                      active
                        ? "bg-red-50 text-red-600"
                        : "text-[var(--text-primary)] hover:bg-[var(--bg-soft)]"
                    )}
                  >
                    <span>{item.label}</span>
                    <ChevronRight className="h-4 w-4 shrink-0 opacity-40" />
                  </Link>
                );
              })}
            </nav>

            <div className="mt-4 flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] px-4 py-3">
              <span className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)]">
                <ThemeToggle className="h-8 w-8" />
                <span>Language</span>
              </span>
              <div className="flex gap-1.5">
                {(["en", "it"] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLocale(lang)}
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-bold uppercase tracking-widest",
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

            <div className="mt-3 flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] px-4 py-3">
              <span className="text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)]">Currency</span>
              <CurrencySelect full />
            </div>
          </div>

          {/* Fixed bottom actions */}
          <div className="grid shrink-0 grid-cols-1 gap-2.5 border-t border-[var(--border-subtle)] pt-4">
            {customer ? (
              <Link
                href="/account"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-2 rounded-full bg-red-600 py-3 text-xs font-bold uppercase tracking-widest text-white"
              >
                <UserRound className="h-4 w-4" />
                <span>My account</span>
              </Link>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/auth/signin"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center rounded-full border border-[var(--border-subtle)] py-3 text-xs font-bold uppercase tracking-widest text-[var(--text-primary)]"
                >
                  {ui.signIn}
                </Link>
                <Link
                  href="/auth/signup"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center rounded-full bg-red-600 py-3 text-xs font-bold uppercase tracking-widest text-white"
                >
                  {ui.freeSignup}
                </Link>
              </div>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
