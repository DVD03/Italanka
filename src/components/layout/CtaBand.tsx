"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Headset } from "lucide-react";
import { useApp } from "@/context/AppProviders";
import { Band, Reveal } from "@/components/motion/Motion";

/** Closing call-to-action section used at the end of inner pages. */
export function CtaBand({ tone = "b" }: { tone?: "a" | "b" }) {
  const { locale } = useApp();
  const it = locale === "it";
  return (
    <Band tone={tone}>
      <Reveal className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div className="flex items-start gap-5">
          <span className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-red-600 text-white shadow-glow sm:flex">
            <Headset className="h-6 w-6" />
          </span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-red-600">
              {it ? "Assistenza tecnica" : "Technical support"}
            </p>
            <h2 className="mt-2 max-w-2xl text-2xl font-black uppercase leading-tight tracking-tight sm:text-3xl">
              {it
                ? "Serve aiuto per scegliere l'abrasivo giusto?"
                : "Need help choosing the right abrasive?"}
            </h2>
            <p className="mt-2 max-w-xl font-body text-sm text-[var(--text-secondary)]">
              {it
                ? "I nostri tecnici rispondono entro un giorno lavorativo con prezzi e consigli."
                : "Our engineers reply within one business day with pricing and advice."}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/contact"
            className="btn-shine inline-flex items-center gap-2 rounded-full bg-red-600 px-7 py-4 text-xs font-bold uppercase tracking-widest text-white shadow-glow transition hover:bg-red-700"
          >
            {it ? "Contattaci" : "Contact us"}
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)] px-7 py-4 text-xs font-bold uppercase tracking-widest transition hover:border-red-600 hover:text-red-600"
          >
            {it ? "Catalogo" : "Browse catalog"}
          </Link>
        </div>
      </Reveal>
    </Band>
  );
}
