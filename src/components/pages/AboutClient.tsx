"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Award, CheckCircle2, Cpu, Factory, ShieldCheck } from "lucide-react";
import { SiteSettings } from "@/types";
import { useApp } from "@/context/AppProviders";
import { Band } from "@/components/motion/Motion";
import { CtaBand } from "@/components/layout/CtaBand";
import { PageHero } from "@/components/motion/Motion";

export function AboutClient({ settings }: { settings: SiteSettings }) {
  const { locale } = useApp();

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)]">
      {/* Header */}
      <PageHero
        eyebrow={locale === "it" ? "LA NOSTRA STORIA" : "OUR STORY"}
        title={locale === "it" ? "Chi Siamo" : "About Us"}
        subtitle={
          locale === "it"
            ? "Eccellenza e innovazione nel mondo degli abrasivi industriali."
            : "Excellence and innovation in industrial abrasives."
        }
      />

      {/* 2-Column Heritage + Competence Lab Collage */}
      <Band tone="a">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12">
          {/* Left Narrative */}
          <div className="lg:col-span-6 space-y-6">
            <blockquote className="border-l-4 border-red-600 pl-5 text-xl font-black italic leading-snug sm:text-2xl">
              {locale === "it"
                ? "Siamo nati dalla volonta di fornire soluzioni abrasive ad alte prestazioni che riducano tempi di lavorazione e costi operativi per officine, industrie e rivenditori."
                : "We were founded with a singular engineering goal: delivering innovative abrasive solutions that solve daily production bottlenecks, saving time and tooling cost per part."}
            </blockquote>

            <p className="font-body text-base leading-relaxed text-[var(--text-secondary)]">
              {locale === "it"
                ? "Da oltre quindici anni operiamo nel settore degli abrasivi tecnici rigidi, flessibili e diamantati. La nostra sede non e un semplice magazzino, ma un centro di competenza dove testiamo minerali ceramici, resine refrigeranti e giunzioni per ogni specifica lega metallica."
                : "For over fifteen years, our team has operated at the forefront of coated, bonded, non-woven, and super-abrasive technology. Our facility serves not merely as a distribution hub, but as a full technical competence center where we benchmark grain breakdown, thermal behavior, and belt splice strength."}
            </p>

            <p className="font-body text-base leading-relaxed text-[var(--text-secondary)]">
              {locale === "it"
                ? "Crediamo che la qualita costante non sia mai casuale, ma il risultato di controlli rigorosi sui lotti, partnership con i migliori produttori mondiali e assistenza diretta sul campo."
                : "Our track record is built on direct collaborations with heavy steel fabricators, marine yards, automotive refinishers, and precision machinists. Quality is never accidental—it is the result of strict ISO batch verification and continuous field testing."}
            </p>

            <div className="grid grid-cols-2 gap-4 pt-4">
              <div className="surface-card rounded-3xl p-5">
                <p className="text-3xl font-black text-red-600">{settings.yearsExperience}</p>
                <p className="mt-1 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  Years of Surface Engineering
                </p>
              </div>
              <div className="surface-card rounded-3xl p-5">
                <p className="text-3xl font-black text-red-600">{settings.catalogCodesCount}</p>
                <p className="mt-1 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  Ready-to-Ship SKU Variants
                </p>
              </div>
            </div>
          </div>

          {/* Right High-Res Bento Collage (Fixing the empty boxes of the reference site) */}
          <div className="lg:col-span-6 grid grid-cols-12 gap-5">
            <div className="col-span-7 overflow-hidden rounded-[32px] border border-[var(--border-subtle)] bg-zinc-900 h-80 relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=900&q=80"
                alt="Precision spark grinding trial"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              <span className="absolute bottom-5 left-5 font-mono text-[11px] font-bold uppercase tracking-widest text-white">
                INOX Alloy Testing Cell
              </span>
            </div>

            <div className="col-span-5 overflow-hidden rounded-[32px] border border-[var(--border-subtle)] bg-zinc-900 h-80 relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=700&q=80"
                alt="Industrial belt conversion"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              <span className="absolute bottom-5 left-5 font-mono text-[11px] font-bold uppercase tracking-widest text-red-400">
                Splicing Lab
              </span>
            </div>

            <div className="col-span-12 surface-card rounded-[32px] p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-red-600 text-white">
                  <ShieldCheck className="h-7 w-7" />
                </div>
                <div>
                  <h3 className="text-lg font-black uppercase tracking-tight">
                    Certified European Safety Compliance
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Every batch conforms to OSA, EN 12413 (Bonded), EN 13743 (Coated), and EN 13236 (Diamond).
                  </p>
                </div>
              </div>
              <Link
                href="/contact"
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[var(--text-primary)] px-5 py-3 text-xs font-black uppercase tracking-wider text-[var(--bg-canvas)] hover:bg-red-600 hover:text-white transition"
              >
                <span>Book Trial</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </Band>

      {/* Vision & Pillars */}
      <Band tone="b">
        <div className="surface-card rounded-[40px] p-8 sm:p-14">
          <p className="text-xs font-black uppercase tracking-[0.4em] text-red-600">
            {locale === "it" ? "LA NOSTRA VISIONE" : "OUR TECHNICAL PILLARS"}
          </p>
          <h2 className="metallized-heading mt-3 text-3xl font-black uppercase tracking-tight sm:text-4xl">
            {locale === "it"
              ? "Tecnologia, Sicurezza Operativa e Continuita di Fornitura"
              : "Metallurgical Precision, Operator Safety & Supply Continuity"}
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                icon: Cpu,
                title: "Grain Micro-Fracture Science",
                body: "Controlled crystalline fracture mechanics keep cutting edges sharp at lower operator push force, reducing fatigue and vibration.",
              },
              {
                icon: Factory,
                title: "Custom Endless Conversion",
                body: "From 10x330mm pneumatic file belts to 1350mm wide calibration belts, spliced with angle-matched polymeric joints.",
              },
              {
                icon: Award,
                title: "Dedicated B2B ERP Fulfillment",
                body: "Guaranteed lot consistency, barcoded outer cartons, and automated restock scheduling for industrial distributors.",
              },
            ].map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.title} className="space-y-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-600/15 text-red-500">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-black uppercase">{pillar.title}</h3>
                  <p className="font-body text-sm leading-relaxed text-[var(--text-secondary)]">
                    {pillar.body}
                  </p>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-red-500">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Verified Standard</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Band>
      <CtaBand tone="a" />
    </div>
  );
}
