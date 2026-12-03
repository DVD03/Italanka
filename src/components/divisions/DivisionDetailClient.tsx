"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Boxes,
  ChevronRight,
  Headset,
  Layers,
  Package,
  Tag,
} from "lucide-react";
import { Category, Product, Promotion, SiteSettings } from "@/types";
import { useApp } from "@/context/AppProviders";
import { DivisionGlyph, DivisionVisual } from "@/components/divisions/DivisionGlyph";
import { ProductCard3D } from "@/components/products/ProductCard3D";
import { CountUp, EASE_OUT, Reveal, Stagger, StaggerItem } from "@/components/motion/Motion";
import { formatMoney, tText } from "@/lib/utils";

export function DivisionDetailClient({
  division,
  products,
  otherDivisions,
  promotion,
  settings,
}: {
  division: Category;
  products: Product[];
  otherDivisions: Category[];
  promotion?: Promotion;
  settings: SiteSettings;
}) {
  const { locale } = useApp();
  const it = locale === "it";
  const skus = products.flatMap((p) => p.skus);
  const stockBoxes = skus.reduce((acc, s) => acc + s.stockBoxes, 0);
  const fromPrice = skus.length ? Math.min(...skus.filter((s) => s.unitPrice > 0).map((s) => s.unitPrice)) : null;
  const applications = Array.from(new Set(products.flatMap((p) => p.applications))).slice(0, 10);
  const name = tText(division.name, locale);

  return (
    <div className="bg-[var(--bg-canvas)]">
      {/* Hero */}
      <section className="hero-surface relative overflow-hidden border-b border-[var(--border-subtle)]">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 py-14 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-6">
            <motion.nav
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)]"
            >
              <Link href="/" className="hover:text-red-600">Home</Link>
              <ChevronRight className="h-3 w-3" />
              <Link href="/divisions" className="hover:text-red-600">
                {it ? "Divisioni" : "Divisions"}
              </Link>
              <ChevronRight className="h-3 w-3" />
              <span className="truncate text-[var(--text-primary)]">{name}</span>
            </motion.nav>

            <motion.div
              initial={{ opacity: 0, scale: 0.8, rotate: -40 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 0.9, ease: EASE_OUT }}
              className="mt-8"
            >
              <DivisionGlyph style={division.visualStyle} className="h-16 w-16" />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08, ease: EASE_OUT }}
              className="metallized-heading mt-6 text-4xl font-black uppercase leading-[1.02] tracking-tight sm:text-5xl lg:text-6xl"
            >
              {name}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16, ease: EASE_OUT }}
              className="mt-4 text-sm font-bold uppercase tracking-[0.18em] text-red-600"
            >
              {tText(division.subtitle, locale)}
            </motion.p>
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.22, ease: EASE_OUT }}
              className="mt-6 max-w-xl font-body text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg"
            >
              {tText(division.description, locale)}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3, ease: EASE_OUT }}
              className="mt-9 flex flex-wrap gap-3"
            >
              <a
                href="#division-products"
                className="btn-shine inline-flex items-center gap-2 rounded-full bg-red-600 px-7 py-4 text-xs font-bold uppercase tracking-widest text-white shadow-glow transition hover:bg-red-700"
              >
                {it ? "Vedi i prodotti" : "View products"}
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-white px-7 py-4 text-xs font-bold uppercase tracking-widest transition hover:border-red-600 hover:text-red-600"
              >
                <Headset className="h-4 w-4" />
                {it ? "Consulenza tecnica" : "Technical advice"}
              </Link>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.1, ease: EASE_OUT }}
            className="lg:col-span-6"
          >
            <div className="relative">
              <div className="crimson-aura absolute -inset-10" />
              <DivisionVisual
                style={division.visualStyle}
                imageUrl={division.imageUrl}
                alt={name}
                className="group relative aspect-[4/3] rounded-[36px] border border-[var(--border-subtle)] shadow-lift"
              />
              {promotion && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7, duration: 0.6, ease: EASE_OUT }}
                  className="absolute -bottom-6 left-6 right-6 flex items-center gap-4 rounded-2xl border border-[var(--border-subtle)] bg-white p-4 shadow-lift sm:left-auto sm:w-80"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white">
                    <Tag className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-red-600">
                      -{promotion.discountPercent}% · {promotion.code}
                    </p>
                    <p className="truncate text-sm font-semibold">{tText(promotion.title, locale)}</p>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats band */}
      <div className="band-a pb-16">
      <section className="mx-auto max-w-7xl px-6 lg:px-8">
        <Stagger className="-mt-px grid grid-cols-2 divide-x divide-y divide-[var(--border-subtle)] border-x border-b border-[var(--border-subtle)] bg-white md:grid-cols-4 md:divide-y-0">
          {[
            { icon: Package, label: it ? "Serie prodotto" : "Product series", value: String(products.length) },
            { icon: Layers, label: it ? "Codici SKU" : "SKU codes", value: String(skus.length) },
            { icon: Boxes, label: it ? "Scatole a magazzino" : "Boxes in stock", value: stockBoxes.toLocaleString("en-US") },
            {
              icon: Tag,
              label: it ? "Prezzo unitario da" : "Unit price from",
              value: fromPrice !== null ? formatMoney(fromPrice, settings.currencySymbol) : "—",
            },
          ].map((stat) => (
            <StaggerItem key={stat.label} className="p-6 sm:p-8">
              <stat.icon className="h-5 w-5 text-red-600" />
              <p className="mt-4 text-3xl font-black tracking-tight">
                <CountUp value={stat.value} />
              </p>
              <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--text-muted)]">
                {stat.label}
              </p>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Applications */}
      {applications.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 pt-16 lg:px-8">
          <Reveal>
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[var(--text-muted)]">
              {it ? "Applicazioni tipiche" : "Typical applications"}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {applications.map((app, i) => (
                <motion.span
                  key={app}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.04 }}
                  className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-soft)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)]"
                >
                  {app}
                </motion.span>
              ))}
            </div>
          </Reveal>
        </section>
      )}

      </div>

      {/* Products */}
      <div className="band-b py-16 sm:py-20">
      <section id="division-products" className="mx-auto max-w-7xl scroll-mt-28 px-6 lg:px-8">
        <Reveal className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-red-600">
              {it ? "Gamma prodotti" : "Product range"}
            </p>
            <h2 className="mt-2 text-3xl font-black uppercase tracking-tight sm:text-4xl">
              {it ? `Prodotti ${name}` : `${name} range`}
            </h2>
          </div>
          <Link
            href={`/products?category=${division.slug}`}
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-red-600"
          >
            <span className="link-underline">{it ? "Apri nel catalogo" : "Open in catalog"}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>

        {products.length > 0 ? (
          <Stagger className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <StaggerItem key={product.id}>
                <ProductCard3D product={product} currencySymbol={settings.currencySymbol} />
              </StaggerItem>
            ))}
          </Stagger>
        ) : (
          <Reveal className="mt-10 rounded-[28px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-soft)] p-12 text-center">
            <p className="text-lg font-bold">
              {it ? "Nuovi prodotti in arrivo" : "New products coming soon"}
            </p>
            <p className="mt-2 font-body text-sm text-[var(--text-secondary)]">
              {it
                ? "Contatta il nostro ufficio vendite per disponibilità e codici su richiesta."
                : "Contact our sales desk for availability and made-to-order codes."}
            </p>
            <Link
              href="/contact"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-red-600 px-6 py-3 text-xs font-bold uppercase tracking-widest text-white"
            >
              {it ? "Contattaci" : "Contact sales"}
            </Link>
          </Reveal>
        )}
      </section>

      </div>

      {/* Other divisions */}
      <div className="band-a py-16 sm:py-20">
      <section className="mx-auto max-w-7xl px-6 lg:px-8">
        <Reveal className="flex items-end justify-between gap-4">
          <h2 className="text-2xl font-black uppercase tracking-tight sm:text-3xl">
            {it ? "Altre divisioni" : "Explore other divisions"}
          </h2>
          <Link
            href="/divisions"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)] hover:text-red-600"
          >
            <ArrowLeft className="h-4 w-4" />
            {it ? "Tutte" : "All divisions"}
          </Link>
        </Reveal>
        <Stagger className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4" stagger={0.05}>
          {otherDivisions.map((cat) => (
            <StaggerItem key={cat.id}>
              <Link
                href={`/divisions/${cat.slug}`}
                className="group flex h-full items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-white p-4 transition hover:-translate-y-0.5 hover:border-red-200 hover:shadow-soft"
              >
                <DivisionGlyph
                  style={cat.visualStyle}
                  className="h-11 w-11 shrink-0 transition-transform duration-500 group-hover:rotate-[30deg]"
                />
                <span className="line-clamp-2 text-sm font-bold leading-snug transition group-hover:text-red-600">
                  {tText(cat.name, locale)}
                </span>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </section>
      </div>
    </div>
  );
}
