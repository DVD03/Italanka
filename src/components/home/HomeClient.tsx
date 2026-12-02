"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  CheckCircle2,
  Cpu,
  FileText,
  Layers,
  ShieldCheck,
  Tag,
  Truck,
  Wrench,
  X,
} from "lucide-react";
import { Category, Product, ProductVisualVariant, SiteSettings } from "@/types";
import { useApp } from "@/context/AppProviders";
import { ProductCard3D } from "@/components/products/ProductCard3D";
import { PartnerLogos } from "@/components/home/PartnerLogos";
import { tText } from "@/lib/utils";
import { AbrasiveSvgRender } from "@/components/visuals/AbrasiveSvgRender";
import { DivisionGlyph, DivisionVisual } from "@/components/divisions/DivisionGlyph";
import { CountUp, EASE_OUT, Reveal, Stagger, StaggerItem } from "@/components/motion/Motion";

const SLIDE_MS = 6500;

interface HomeClientProps {
  settings: SiteSettings;
  categories: Category[];
  featuredProducts: Product[];
}

const HERO_SLIDES = [
  {
    id: 1,
    variant: "flap-disc" as ProductVisualVariant,
    eyebrow: {
      en: "MICRO-CRYSTALLINE CERAMIC DIVISION",
      it: "DIVISIONE CERAMICO MICROCRISTALLINO",
    },
    subtitle: {
      en: "Self-sharpening cryo-coated abrasives engineered for stainless steel, duplex alloys, and heavy weld blending.",
      it: "Abrasivi ceramici auto-affilanti con additivo freddo per acciaio inox, leghe speciali e carpenteria pesante.",
    },
    image:
      "https://images.unsplash.com/photo-1598302936625-6075fbd98dd7?auto=format&fit=crop&w=1600&q=70",
  },
  {
    id: 2,
    variant: "cutting-wheel" as ProductVisualVariant,
    eyebrow: {
      en: "ULTRA-THIN 1.0MM INOX SLITTING",
      it: "TAGLIO ULTRASOTTILE INOX 1.0MM",
    },
    subtitle: {
      en: "OSA-certified Fe/S/Cl-free resinoid cutting wheels for cold, burr-free precision cuts at 80 m/s.",
      it: "Dischi da taglio certificati OSA esenti da ferro e zolfo per tagli rapidi e freddi senza bava a 80 m/s.",
    },
    image:
      "https://images.unsplash.com/photo-1647586028042-1de4d4a935e6?auto=format&fit=crop&w=1600&q=70",
  },
  {
    id: 3,
    variant: "sanding-belt" as ProductVisualVariant,
    eyebrow: {
      en: "CUSTOM ENDLESS BELT CONVERSION LAB",
      it: "LABORATORIO NASTRI ABRASIVI SU MISURA",
    },
    subtitle: {
      en: "Bi-directional butt-spliced narrow, portable, and wide endless belts built to your exact machine tolerances.",
      it: "Giunzione bidirezionale ad alta tenuta di nastri stretti e larghi per impianti robotizzati e manuali.",
    },
    image:
      "https://images.unsplash.com/photo-1522322512347-a0e57fd1744c?auto=format&fit=crop&w=1600&q=70",
  },
  {
    id: 4,
    variant: "velcro-disc" as ProductVisualVariant,
    eyebrow: {
      en: "ARCHITECTURAL SATIN & ORBITAL FINISHING",
      it: "SATINATURA ARCHITETTONICA E LEVIGATURA FILM",
    },
    subtitle: {
      en: "15-hole tear-proof PET film discs and non-woven combi drums for uniform micron-grade surface conditioning.",
      it: "Dischi velcrati multiforo su film PET e rulli misti TNT per finiture superficiali perfettamente costanti.",
    },
    image:
      "https://images.unsplash.com/photo-1747999461210-a56f72294428?auto=format&fit=crop&w=1600&q=70",
  },
];

export function HomeClient({
  settings,
  categories,
  featuredProducts,
}: HomeClientProps) {
  const { locale, ui } = useApp();
  const [slideIdx, setSlideIdx] = useState(0);
  const [specModalOpen, setSpecModalOpen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, SLIDE_MS);
    return () => clearInterval(timer);
  }, [slideIdx]);

  const activeSlide = HERO_SLIDES[slideIdx];

  // Warm up the next background photo so the crossfade never waits on the network.
  useEffect(() => {
    const next = HERO_SLIDES[(slideIdx + 1) % HERO_SLIDES.length];
    const w = window.innerWidth < 768 ? 800 : window.innerWidth < 1280 ? 1200 : 1600;
    const img = new Image();
    img.src = next.image.replace("w=1600", `w=${w}`);
  }, [slideIdx]);

  return (
    <div className="bg-[var(--bg-canvas)]">
      {/* Announcement strip */}
      <div className="relative overflow-hidden bg-gradient-to-r from-red-700 via-red-600 to-red-700">
        <div className="flex w-max animate-marquee items-center gap-12 whitespace-nowrap py-2.5">
          {Array.from({ length: 6 }).map((_, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.22em] text-white"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-white/70" />
              {tText(settings.announcementBanner, locale)}
            </span>
          ))}
        </div>
      </div>

      {/* 1. Hero */}
      <section className="hero-cinema relative overflow-hidden bg-[#0b0b0e] text-white">
        {/* Rotating background photos (crossfade + slow Ken Burns zoom), synced with the slides */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <AnimatePresence initial={false}>
            <motion.div
              key={`bg-${activeSlide.id}`}
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.4, ease: "easeInOut" }}
            >
              <motion.img
                src={activeSlide.image}
                srcSet={[800, 1200, 1600].map((w) => `${activeSlide.image.replace("w=1600", `w=${w}`)} ${w}w`).join(", ")}
                sizes="100vw"
                alt=""
                decoding="async"
                fetchPriority={slideIdx === 0 ? "high" : "auto"}
                className="h-full w-full object-cover will-change-transform"
                initial={{ scale: 1.15, x: "2%" }}
                animate={{ scale: 1.02, x: "-2%" }}
                transition={{ duration: SLIDE_MS / 1000 + 1.5, ease: "linear" }}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = "none";
                }}
              />
            </motion.div>
          </AnimatePresence>
          <div className="hero-overlay absolute inset-0" />
        </div>
        <div className="relative mx-auto grid min-h-[calc(100vh-7rem)] max-w-7xl grid-cols-1 items-center gap-12 px-6 py-16 lg:grid-cols-12 lg:px-8 lg:py-10">
          <div className="lg:col-span-6">


            <h1 className="text-5xl font-black uppercase leading-[0.92] tracking-tight sm:text-6xl lg:text-[5.4rem]">
              {settings.companyName.split(" ").map((word, i) => (
                <span key={word + i} className="block overflow-hidden pb-1">
                  <motion.span
                    initial={{ y: "105%" }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.9, delay: 0.1 + i * 0.12, ease: EASE_OUT }}
                    className={i === 0 ? "metallized-heading block" : "accent-text block"}
                  >
                    {word}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.35, ease: EASE_OUT }}
              className="mt-6 text-sm font-bold uppercase tracking-[0.2em] text-[var(--text-primary)]"
            >
              {tText(settings.tagline, locale)}
            </motion.p>

            <div className="mt-4 min-h-[56px] max-w-xl">
              <AnimatePresence mode="wait">
                <motion.p
                  key={`sub-${activeSlide.id}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.45 }}
                  className="font-body text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg"
                >
                  {tText(activeSlide.subtitle, locale)}
                </motion.p>
              </AnimatePresence>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.45, ease: EASE_OUT }}
              className="mt-9 flex flex-wrap items-center gap-3"
            >
              <Link
                href="/products"
                className="btn-shine group inline-flex items-center gap-2.5 rounded-full bg-red-600 px-7 py-4 text-xs font-bold uppercase tracking-[0.16em] text-white shadow-glow transition hover:bg-red-700"
              >
                <span>{ui.browseCatalog}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/divisions"
                className="inline-flex items-center gap-2.5 rounded-full border border-white/35 bg-white/10 px-7 py-4 text-xs font-bold uppercase tracking-[0.16em] text-white md:backdrop-blur-md transition hover:border-white hover:bg-white hover:text-[#111114]"
              >
                <Layers className="h-4 w-4" />
                <span>{locale === "it" ? "Le divisioni" : "Our divisions"}</span>
              </Link>
              <button
                type="button"
                onClick={() => setSpecModalOpen(true)}
                className="inline-flex items-center gap-2 px-3 py-4 text-xs font-bold uppercase tracking-[0.16em] text-[var(--text-secondary)] transition hover:text-red-600"
              >
                <FileText className="h-4 w-4" />
                <span className="link-underline">{ui.downloadCatalog}</span>
              </button>
            </motion.div>

            {/* Slide progress */}
            <div className="mt-12 flex items-center gap-3">
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  aria-label={`Show slide ${idx + 1}`}
                  onClick={() => setSlideIdx(idx)}
                  className="relative h-1 w-14 overflow-hidden rounded-full bg-[var(--bg-muted)]"
                >
                  {idx === slideIdx && (
                    <motion.span
                      key={`bar-${slideIdx}`}
                      className="absolute inset-y-0 left-0 rounded-full bg-red-600"
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: SLIDE_MS / 1000, ease: "linear" }}
                    />
                  )}
                  {idx < slideIdx && <span className="absolute inset-0 rounded-full bg-white/60" />}
                </button>
              ))}
            </div>
          </div>

          {/* Hero visual */}
          <div className="relative lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.1, ease: EASE_OUT }}
              className="relative mx-auto aspect-square w-full max-w-[560px]"
            >
                            <div className="absolute inset-[6%] animate-spin-slower rounded-full border border-dashed border-[var(--border-strong)]" />
              <div className="absolute inset-[16%] rounded-full border border-white/20 bg-white/10 shadow-lift md:backdrop-blur-md" />
              <div className="absolute inset-[16%] animate-spin-slow rounded-full">
                <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-red-600 shadow-glow" />
              </div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSlide.id}
                  initial={{ opacity: 0, rotate: -90, scale: 0.7 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 90, scale: 0.7 }}
                  transition={{ duration: 0.8, ease: EASE_OUT }}
                  className="absolute inset-[20%]"
                >
                  <div className="h-full w-full animate-float-subtle">
                    <AbrasiveSvgRender variant={activeSlide.variant} className="h-full w-full" />
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Floating stat chips */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8, duration: 0.7, ease: EASE_OUT }}
                className="absolute left-0 top-[18%] rounded-2xl border border-white/15 bg-[#0b0b0e]/60 text-white md:backdrop-blur-md px-4 py-3 shadow-lift backdrop-blur"
              >
                <p className="text-2xl font-black tracking-tight">
                  <CountUp value={settings.catalogCodesCount} />
                </p>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                  {ui.codesCatalogLabel}
                </p>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1, duration: 0.7, ease: EASE_OUT }}
                className="absolute bottom-[14%] right-0 flex items-center gap-3 rounded-2xl border border-white/15 bg-[#0b0b0e]/60 text-white md:backdrop-blur-md px-4 py-3 shadow-lift backdrop-blur"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600 text-white">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-black uppercase">{settings.isoStandard || "OSA / ISO"}</p>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                    EN 12413 · EN 13743
                  </p>
                </div>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.2, duration: 0.7, ease: EASE_OUT }}
                className="absolute bottom-[2%] left-[10%] flex items-center gap-2 rounded-full border border-white/15 bg-[#0b0b0e]/60 text-white md:backdrop-blur-md px-4 py-2 shadow-soft backdrop-blur"
              >
                <Truck className="h-4 w-4 text-red-600" />
                <span className="text-[11px] font-bold uppercase tracking-wider">
                  {settings.dispatchHours} {ui.dispatchLabel}
                </span>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Division marquee */}
      <section className="border-y border-white/10 bg-[#111114] py-5">
        <div className="relative overflow-hidden">
          <div className="flex w-max animate-marquee items-center gap-10 marquee-hover-pause">
            {[...categories, ...categories].map((cat, i) => (
              <Link
                key={`${cat.id}-${i}`}
                href={`/divisions/${cat.slug}`}
                className="group inline-flex items-center gap-3 whitespace-nowrap"
              >
                <DivisionGlyph style={cat.visualStyle} className="h-9 w-9 transition-transform duration-500 group-hover:rotate-45" />
                <span className="text-sm font-bold uppercase tracking-wider text-white transition group-hover:text-red-400">
                  {tText(cat.name, locale)}
                </span>
                <span className="ml-6 h-1.5 w-1.5 rounded-full bg-red-500" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Brand & metrics */}
      <section className="band-a">
        <div className="mx-auto max-w-7xl px-6 py-24 lg:px-8 lg:py-32">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12">
          <Reveal className="space-y-6 lg:col-span-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.32em] text-red-600">
              {ui.italianExcellence}
            </p>
            <h2 className="metallized-heading text-4xl font-black uppercase leading-[0.98] tracking-tight sm:text-5xl lg:text-6xl">
              {ui.expertsTitle}
            </h2>
            <p className="max-w-2xl font-body text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              {ui.expertsBody}
            </p>

            <Stagger className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--border-subtle)] sm:grid-cols-4">
              {[
                { value: settings.yearsExperience, label: ui.yearsExpLabel },
                { value: settings.catalogCodesCount, label: ui.codesCatalogLabel },
                { value: settings.dispatchHours, label: ui.dispatchLabel },
                { value: "OSA / ISO", label: ui.isoLabel },
              ].map((stat) => (
                <StaggerItem key={stat.label} className="bg-white p-5">
                  <p className="whitespace-nowrap text-3xl font-black tracking-tight sm:text-[2rem]">
                    <CountUp value={stat.value} />
                  </p>
                  <div className="mt-2 h-0.5 w-8 rounded-full bg-red-600" />
                  <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                    {stat.label}
                  </p>
                </StaggerItem>
              ))}
            </Stagger>
          </Reveal>

          <Reveal className="lg:col-span-5" delay={0.1}>
            <div className="surface-card relative overflow-hidden rounded-[36px] p-8 sm:p-10">
              <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-red-100 blur-3xl" />
              <p className="relative inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.26em] text-red-600">
                <ShieldCheck className="h-4 w-4" />
                <span>{ui.consultingBadge}</span>
              </p>
              <h3 className="relative mt-4 text-2xl font-black uppercase tracking-tight sm:text-3xl">
                {ui.consultingTitle}
              </h3>
              <p className="relative mt-4 font-body text-sm leading-relaxed text-[var(--text-secondary)]">
                {ui.consultingBody}
              </p>
              <ul className="relative mt-6 space-y-3 text-sm font-semibold">
                {[
                  locale === "it" ? "Calibrazione velocità periferica e ruote di contatto" : "Peripheral speed & contact wheel calibration",
                  locale === "it" ? "Audit per eliminare l'ossidazione termica su INOX" : "INOX heat-tint elimination audits",
                  locale === "it" ? "Test costo-per-pezzo su sequenze di grana" : "Grit sequence cost-per-part testing",
                ].map((point, i) => (
                  <motion.li
                    key={point}
                    initial={{ opacity: 0, x: -12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 + i * 0.1 }}
                    className="flex items-center gap-3"
                  >
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-red-600" />
                    <span>{point}</span>
                  </motion.li>
                ))}
              </ul>
              <div className="relative mt-8 flex items-center justify-between border-t border-[var(--border-subtle)] pt-6">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)]">
                    {locale === "it" ? "Ufficio tecnico diretto" : "Direct engineering desk"}
                  </p>
                  <p className="font-mono text-sm font-bold text-red-600">{settings.emailTech}</p>
                </div>
                <Link
                  href="/contact"
                  aria-label="Contact"
                  className="group inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--ink)] text-white transition hover:bg-red-600"
                >
                  <ArrowUpRight className="h-5 w-5 transition-transform group-hover:rotate-45" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
      </section>

      {/* 3. Divisions */}
      <section className="band-b relative overflow-hidden py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <Reveal className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.32em] text-red-600">
                {ui.divisionsEyebrow}
              </p>
              <h2 className="metallized-heading mt-3 text-4xl font-black uppercase tracking-tight sm:text-5xl">
                {ui.divisionsTitle}
              </h2>
            </div>
            <Link
              href="/divisions"
              className="group inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-white px-6 py-3 text-xs font-bold uppercase tracking-widest transition hover:border-red-600 hover:text-red-600"
            >
              <span>{locale === "it" ? "Tutte le divisioni" : "All divisions"}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>

          <Stagger className={`mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 ${categories.slice(0, 8).length % 4 === 0 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`} stagger={0.06}>
            {categories.slice(0, 8).map((cat, index) => (
              <StaggerItem key={cat.id}>
                <Link
                  href={`/divisions/${cat.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-[28px] border border-[var(--border-subtle)] bg-white transition duration-500 hover:-translate-y-1.5 hover:border-red-200 hover:shadow-lift"
                >
                  <DivisionVisual
                    style={cat.visualStyle}
                    imageUrl={cat.imageUrl}
                    alt={tText(cat.name, locale)}
                    className="aspect-[4/3]"
                  />
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between">
                      <DivisionGlyph
                        style={cat.visualStyle}
                        className="-mt-12 h-12 w-12 transition-transform duration-500 group-hover:rotate-[30deg]"
                      />
                      <span className="font-mono text-xs font-bold text-[var(--text-muted)]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="mt-4 text-lg font-black uppercase leading-tight tracking-tight transition group-hover:text-red-600">
                      {tText(cat.name, locale)}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 flex-1 font-body text-xs leading-relaxed text-[var(--text-secondary)]">
                      {tText(cat.subtitle, locale)}
                    </p>
                    <div className="mt-5 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-red-600">
                      <span>{ui.exploreDivision}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* 4. Featured products */}
      <section className="band-a">
        <div className="mx-auto max-w-7xl px-6 py-24 lg:px-8">
        <Reveal className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.32em] text-red-600">
              {locale === "it" ? "SERIE DI PUNTA" : "HIGH-OUTPUT FLAGSHIPS"}
            </p>
            <h2 className="metallized-heading mt-3 text-3xl font-black uppercase tracking-tight sm:text-5xl">
              {locale === "it" ? "Serie Industriali Top" : "Top Industrial Series"}
            </h2>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-red-600"
          >
            <span className="link-underline">{ui.viewAllProducts}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>

        <Stagger className="mt-12 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {featuredProducts.map((product) => (
            <StaggerItem key={product.id}>
              <ProductCard3D product={product} currencySymbol={settings.currencySymbol} />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
      </section>

      {/* 5. Partners */}
      <PartnerLogos eyebrow={ui.partnersEyebrow} />

      {/* 6. Value propositions */}
      <section className="band-b">
        <div className="mx-auto max-w-7xl px-6 py-24 lg:px-8">
        <Stagger className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            { icon: Wrench, title: ui.value1Title, body: ui.value1Body, tag: "FIELD LAB" },
            { icon: Truck, title: ui.value2Title, body: ui.value2Body, tag: "ERP DISPATCH" },
            { icon: Cpu, title: ui.value3Title, body: ui.value3Body, tag: "CUSTOM SPLICING" },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <StaggerItem key={card.title}>
                <div className="surface-card group h-full rounded-[30px] p-8 hover:-translate-y-1 hover:border-red-200 hover:shadow-lift">
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600 transition duration-500 group-hover:rotate-[-8deg] group-hover:bg-red-600 group-hover:text-white">
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)]">
                      {card.tag}
                    </span>
                  </div>
                  <h3 className="mt-6 text-xl font-black uppercase tracking-tight">{card.title}</h3>
                  <p className="mt-3 font-body text-sm leading-relaxed text-[var(--text-secondary)]">
                    {card.body}
                  </p>
                </div>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
      </section>

      {/* 7. CTA band */}
      <section className="band-a">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[36px] ink-band px-8 py-14 text-white sm:px-14">
            <motion.div
              aria-hidden
              className="absolute -right-32 -top-32 h-96 w-96 rounded-full border-[48px] border-red-600/30"
              animate={{ rotate: 360 }}
              transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
            />
            <div className="absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-red-600/30 blur-3xl" />
            <div className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-red-300">
                  {locale === "it" ? "Conto commerciale B2B" : "B2B trade account"}
                </p>
                <h2 className="mt-3 text-3xl font-black uppercase leading-tight tracking-tight sm:text-4xl">
                  {locale === "it"
                    ? "Prezzi a volume, preventivi in 24h e consegne programmate."
                    : "Volume pricing, 24h quotes and scheduled deliveries."}
                </h2>
              </div>
              <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
                <Link
                  href="/auth/signup"
                  className="btn-shine inline-flex items-center gap-2 rounded-full bg-red-600 px-7 py-4 text-xs font-bold uppercase tracking-widest text-white transition hover:bg-red-500"
                >
                  {ui.freeSignup}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/promotions"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 px-7 py-4 text-xs font-bold uppercase tracking-widest text-white transition hover:bg-white hover:text-[var(--text-primary)]"
                >
                  <Tag className="h-4 w-4" />
                  {ui.activePromotions}
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
      </section>

      {/* Technical Spec Sheet Quick Modal */}
      <AnimatePresence>
        {specModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="w-full max-w-2xl rounded-[32px] border border-[var(--border-subtle)] bg-white p-8 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-[0.35em] text-red-500">
                    ENGINEERING REFERENCE GUIDE
                  </span>
                  <h3 className="mt-2 text-2xl font-black uppercase tracking-tight">
                    {settings.companyName} — Grit & Speed Matrix
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSpecModalOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] hover:border-red-500"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-6 overflow-x-auto rounded-2xl border border-[var(--border-subtle)]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[var(--bg-soft)] font-mono uppercase text-[var(--text-secondary)]">
                    <tr>
                      <th className="px-4 py-3">Grit Range</th>
                      <th className="px-4 py-3">Recommended Operation</th>
                      <th className="px-4 py-3">Optimal Peripheral Speed</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-primary)]">
                    <tr>
                      <td className="px-4 py-3 font-mono font-bold text-red-600">P24 – P40</td>
                      <td className="px-4 py-3">Heavy Weld Crown Removal & Beveling</td>
                      <td className="px-4 py-3 font-mono">65 – 80 m/s</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-mono font-bold text-red-600">P60 – P80</td>
                      <td className="px-4 py-3">Structural Blending & Edge Chamfering</td>
                      <td className="px-4 py-3 font-mono">55 – 70 m/s</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-mono font-bold text-red-600">P120 – P240</td>
                      <td className="px-4 py-3">Pre-Satin INOX Conditioning & Primer Prep</td>
                      <td className="px-4 py-3 font-mono">35 – 50 m/s</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-mono font-bold text-red-600">P320 – P800</td>
                      <td className="px-4 py-3">Clearcoat, Gelcoat & Mirror Pre-Polishing</td>
                      <td className="px-4 py-3 font-mono">18 – 30 m/s</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <Award className="h-4 w-4 text-red-500" />
                  <span>Compliant with EN 12413, EN 13743 & EN 13236 safety norms</span>
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="rounded-full border border-[var(--border-strong)] px-5 py-2.5 text-xs font-black uppercase tracking-wider hover:bg-[var(--bg-soft)]"
                  >
                    Print / Save PDF
                  </button>
                  <Link
                    href="/products"
                    onClick={() => setSpecModalOpen(false)}
                    className="rounded-full bg-red-600 px-5 py-2.5 text-xs font-black uppercase tracking-wider text-white hover:bg-red-700"
                  >
                    Open Full Catalog
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
