"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Clock3, PackageCheck, Percent } from "lucide-react";
import { useApp } from "@/context/AppProviders";

const PERKS = {
  en: [
    { icon: Percent, title: "Trade pricing", text: "Volume discounts and promo codes for your account." },
    { icon: PackageCheck, title: "Faster ordering", text: "Your company details are filled in at checkout." },
    { icon: Clock3, title: "Order history", text: "Track every purchase order and quote in one place." },
    { icon: BadgeCheck, title: "Made in Italy", text: "Professional abrasives from the Italanka range." },
  ],
  it: [
    { icon: Percent, title: "Prezzi trade", text: "Sconti a volume e codici promo per il tuo account." },
    { icon: PackageCheck, title: "Ordini più rapidi", text: "I dati aziendali vengono compilati al checkout." },
    { icon: Clock3, title: "Storico ordini", text: "Segui ordini e preventivi in un unico posto." },
    { icon: BadgeCheck, title: "Made in Italy", text: "Abrasivi professionali della gamma Italanka." },
  ],
};

export function AuthShell({
  eyebrow,
  title,
  subtitle,
  children,
  footer,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const { locale } = useApp();
  return (
    <div className="bg-[var(--bg-canvas)] px-4 py-10 sm:px-6 sm:py-14 lg:py-20">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-soft lg:grid-cols-[1fr_1.1fr]">
        {/* Brand panel */}
        <aside className="relative hidden overflow-hidden bg-[#111114] p-10 text-white lg:flex lg:flex-col">
          <Image
            src="/products/disco-da-taglio-super-blue-5.webp"
            alt=""
            fill
            sizes="(min-width: 1024px) 40vw, 0px"
            className="object-cover opacity-25"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#111114] via-[#111114]/85 to-[#5a0714]/80" />
          <div className="relative flex h-full flex-col">
            <Link href="/" className="inline-block">
              <Image src="/brand/logo-dark.webp" alt="Italanka" width={600} height={203} className="h-12 w-auto" />
            </Link>
            <h2 className="mt-auto text-3xl font-extrabold leading-tight tracking-tight">
              {locale === "it" ? "Il tuo account trade Italanka" : "Your Italanka trade account"}
            </h2>
            <ul className="mt-8 space-y-5">
              {PERKS[locale].map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-3.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5">
                    <Icon className="h-4 w-4 text-red-400" />
                  </span>
                  <span>
                    <span className="block text-sm font-bold">{title}</span>
                    <span className="block text-sm text-white/65">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Form panel */}
        <section className="p-6 sm:p-10 lg:p-12">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-red-600">{eyebrow}</p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-4xl">{title}</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">{subtitle}</p>
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-8 border-t border-[var(--border-subtle)] pt-6 text-sm text-[var(--text-secondary)]">{footer}</div>}
        </section>
      </div>
    </div>
  );
}

export const authInputCls =
  "w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-soft)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-red-500 focus:bg-[var(--bg-card)] focus:ring-4 focus:ring-red-500/10";

export function Field({
  label,
  children,
  hint,
  className,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
  className?: string;
}) {
  return (
    <label className={"block " + (className ?? "")}>
      <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-[var(--text-muted)]">{hint}</span>}
    </label>
  );
}

export function safeNext(fallback: string): string {
  if (typeof window === "undefined") return fallback;
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/admin") ? next : fallback;
}
