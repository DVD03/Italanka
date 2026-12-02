"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Layers, Package } from "lucide-react";
import { Category } from "@/types";
import { useApp } from "@/context/AppProviders";
import { DivisionGlyph, DivisionVisual } from "@/components/divisions/DivisionGlyph";
import { PageHero, Reveal, Stagger, StaggerItem } from "@/components/motion/Motion";
import { formatMoney, tText } from "@/lib/utils";

export interface DivisionSummary {
  category: Category;
  productCount: number;
  skuCount: number;
  fromPrice: number | null;
}

export function DivisionsClient({
  divisions,
  currencySymbol,
}: {
  divisions: DivisionSummary[];
  currencySymbol: string;
}) {
  const { locale, ui } = useApp();
  const it = locale === "it";
  const [lead, ...rest] = divisions;

  return (
    <div className="bg-[var(--bg-canvas)]">
      <PageHero
        eyebrow={ui.divisionsEyebrow}
        title={it ? "Le Nostre Divisioni" : "Our Divisions"}
        subtitle={
          it
            ? "Ogni divisione riunisce prodotti, competenze tecniche e scorte dedicate a una fase precisa della lavorazione."
            : "Each division brings together dedicated products, technical know-how and warehouse stock for one stage of metal and surface processing."
        }
      >
        <div className="mx-auto mt-8 flex max-w-xl flex-wrap justify-center gap-2">
          {divisions.map(({ category }) => (
            <a
              key={category.id}
              href={`#div-${category.slug}`}
              className="rounded-full border border-[var(--border-subtle)] bg-white px-3.5 py-1.5 text-[11px] font-semibold text-[var(--text-secondary)] transition hover:border-red-300 hover:text-red-600"
            >
              {tText(category.name, locale)}
            </a>
          ))}
        </div>
      </PageHero>

      <section className="band-a py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Lead division: wide feature card */}
        {lead && (
          <Reveal>
            <Link
              id={`div-${lead.category.slug}`}
              href={`/divisions/${lead.category.slug}`}
              className="group surface-card grid scroll-mt-28 grid-cols-1 overflow-hidden rounded-[32px] hover:border-red-200 hover:shadow-lift lg:grid-cols-2"
            >
              <DivisionVisual
                style={lead.category.visualStyle}
                imageUrl={lead.category.imageUrl}
                alt={tText(lead.category.name, locale)}
                className="aspect-[16/10] lg:aspect-auto lg:min-h-[380px]"
              />
              <div className="flex flex-col justify-between p-8 sm:p-10">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold text-red-600">01</span>
                    <span className="h-px w-10 bg-red-600" />
                    <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-[var(--text-muted)]">
                      {it ? "Divisione di punta" : "Flagship division"}
                    </span>
                  </div>
                  <h2 className="mt-5 text-3xl font-black uppercase leading-tight tracking-tight sm:text-4xl">
                    {tText(lead.category.name, locale)}
                  </h2>
                  <p className="mt-2 text-sm font-semibold text-red-600">
                    {tText(lead.category.subtitle, locale)}
                  </p>
                  <p className="mt-5 font-body text-[15px] leading-relaxed text-[var(--text-secondary)]">
                    {tText(lead.category.description, locale)}
                  </p>
                </div>
                <DivisionStats summary={lead} currencySymbol={currencySymbol} />
              </div>
            </Link>
          </Reveal>
        )}

        <Stagger className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3" stagger={0.07}>
          {rest.map((summary, idx) => (
            <StaggerItem key={summary.category.id}>
              <Link
                id={`div-${summary.category.slug}`}
                href={`/divisions/${summary.category.slug}`}
                className="group surface-card flex h-full scroll-mt-28 flex-col overflow-hidden rounded-[28px] hover:-translate-y-1 hover:border-red-200 hover:shadow-lift"
              >
                <DivisionVisual
                  style={summary.category.visualStyle}
                  imageUrl={summary.category.imageUrl}
                  alt={tText(summary.category.name, locale)}
                  className="aspect-[16/10]"
                />
                <div className="flex flex-1 flex-col p-7">
                  <div className="flex items-start justify-between gap-4">
                    <DivisionGlyph style={summary.category.visualStyle} className="-mt-14 h-14 w-14 transition-transform duration-500 group-hover:rotate-[30deg]" />
                    <span className="font-mono text-xs font-bold text-[var(--text-muted)]">
                      {String(idx + 2).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-4 text-xl font-black uppercase leading-tight tracking-tight transition group-hover:text-red-600">
                    {tText(summary.category.name, locale)}
                  </h3>
                  <p className="mt-1.5 text-xs font-semibold text-red-600">
                    {tText(summary.category.subtitle, locale)}
                  </p>
                  <p className="mt-3 line-clamp-3 flex-1 font-body text-sm leading-relaxed text-[var(--text-secondary)]">
                    {tText(summary.category.description, locale)}
                  </p>
                  <DivisionStats summary={summary} currencySymbol={currencySymbol} compact />
                </div>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>

        </div>
      </section>
      <section className="band-b py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[32px] bg-red-600 px-8 py-12 text-white sm:px-14">
            <motion.div
              aria-hidden
              className="absolute -right-24 -top-24 h-80 w-80 rounded-full border-[40px] border-white/10"
              animate={{ rotate: 360 }}
              transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
            />
            <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-red-100">
                  {it ? "Non sai quale divisione?" : "Not sure which division?"}
                </p>
                <p className="mt-2 max-w-xl text-2xl font-black uppercase leading-tight tracking-tight sm:text-3xl">
                  {it
                    ? "I nostri tecnici ti aiutano a scegliere l'abrasivo giusto."
                    : "Our engineers will help you choose the right abrasive."}
                </p>
              </div>
              <Link
                href="/contact"
                className="btn-shine inline-flex items-center gap-2 rounded-full bg-white px-7 py-4 text-xs font-bold uppercase tracking-widest text-red-700 transition hover:scale-[1.03]"
              >
                {it ? "Parla con un tecnico" : "Talk to an engineer"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </Reveal>
        </div>
      </section>
    </div>
  );
}

function DivisionStats({
  summary,
  currencySymbol,
  compact = false,
}: {
  summary: DivisionSummary;
  currencySymbol: string;
  compact?: boolean;
}) {
  const { locale } = useApp();
  const it = locale === "it";
  return (
    <div className="mt-6 flex items-center justify-between border-t border-[var(--border-subtle)] pt-5">
      <div className="flex items-center gap-5 text-xs text-[var(--text-secondary)]">
        <span className="inline-flex items-center gap-1.5">
          <Package className="h-3.5 w-3.5 text-red-600" />
          <b className="text-[var(--text-primary)]">{summary.productCount}</b> {it ? "serie" : "series"}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Layers className="h-3.5 w-3.5 text-red-600" />
          <b className="text-[var(--text-primary)]">{summary.skuCount}</b> SKU
        </span>
        {!compact && summary.fromPrice !== null && (
          <span>
            {it ? "da" : "from"}{" "}
            <b className="font-mono text-[var(--text-primary)]">
              {formatMoney(summary.fromPrice, currencySymbol)}
            </b>
          </span>
        )}
      </div>
      <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-primary)] transition-all duration-300 group-hover:border-red-600 group-hover:bg-red-600 group-hover:text-white">
        <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" />
      </span>
    </div>
  );
}
