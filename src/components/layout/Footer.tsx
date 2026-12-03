"use client";

import React from "react";
import Link from "next/link";
import { Building2, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { useApp } from "@/context/AppProviders";
import { Category, SiteSettings } from "@/types";
import { tText } from "@/lib/utils";

interface FooterProps {
  settings: SiteSettings;
  categories: Category[];
}

export function Footer({ settings, categories }: FooterProps) {
  const { locale, ui } = useApp();

  return (
    <footer className="relative overflow-hidden bg-[#0a0a0c] text-zinc-300">
      {/* Footer Background Image */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/footerbg.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom opacity-90"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0a0a0c]/85 via-[#0a0a0c]/55 to-black/70" />

      <div className="relative z-10 h-1 w-full bg-gradient-to-r from-red-600 via-red-500 to-red-800" />
      <div className="relative z-10 mx-auto max-w-7xl px-6 py-20 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand & ISO */}
          <div className="space-y-5">
            <BrandLogo companyName={settings.companyName} inverted />
            <p className="text-sm leading-relaxed text-zinc-400">
              {ui.footerAbout}
            </p>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-100">
              <ShieldCheck className="h-4 w-4 text-red-500" />
              <span>{settings.isoStandard}</span>
            </div>
          </div>

          {/* Column 2: Core Divisions */}
          <div>
            <h3 className="text-xs font-black uppercase tracking-[0.28em] text-red-500">
              {ui.footerDivisions}
            </h3>
            <ul className="mt-5 space-y-3 text-sm">
              {categories.slice(0, 8).map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/divisions/${cat.slug}`}
                    className="link-underline transition hover:text-white"
                  >
                    {tText(cat.name, locale)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Quick Navigation */}
          <div>
            <h3 className="text-xs font-black uppercase tracking-[0.28em] text-red-500">
              {ui.footerNavigation}
            </h3>
            <ul className="mt-5 space-y-3 text-sm">
              <li>
                <Link href="/divisions" className="link-underline transition hover:text-white">
                  {locale === "it" ? "DIVISIONI" : "DIVISIONS"}
                </Link>
              </li>
              <li>
                <Link href="/products" className="link-underline transition hover:text-white">
                  {ui.navProducts}
                </Link>
              </li>
              <li>
                <Link href="/promotions" className="link-underline transition hover:text-white">
                  {ui.navPromotions}
                </Link>
              </li>
              <li>
                <Link href="/about" className="link-underline transition hover:text-white">
                  {ui.navAbout}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="link-underline transition hover:text-white">
                  {ui.navContact}
                </Link>
              </li>
              <li>
                <Link href="/careers" className="link-underline transition hover:text-white">
                  {ui.navCareers}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Corporate Headquarters */}
          <div>
            <h3 className="text-xs font-black uppercase tracking-[0.28em] text-red-500">
              {ui.footerHeadquarters}
            </h3>
            <ul className="mt-5 space-y-3.5 text-sm text-zinc-400">
              <li className="flex items-start gap-3">
                <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                <span>{settings.legalName}</span>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                <span>
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500">Italy</span>
                  {settings.headquartersAddress}
                </span>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                <span>
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500">Sri Lanka</span>
                  {settings.warehouseAddress}
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                <span className="flex flex-col">
                  <a href={`tel:${settings.phonePrimary.replace(/[^+\d]/g, "")}`} className="transition hover:text-white">
                    {settings.phonePrimary}
                  </a>
                  {settings.phoneLandline && (
                    <a href={`tel:${settings.phoneLandline.replace(/[^+\d]/g, "")}`} className="transition hover:text-white">
                      {settings.phoneLandline}
                    </a>
                  )}
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-red-500" />
                <span>{settings.emailSales}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-8 text-xs text-zinc-300 sm:flex-row">
          <p>
            Copyright 2026 {settings.legalName} — VAT / REG: {settings.vatId}.{" "}
            {ui.allRightsReserved}
          </p>
          <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-300">
            Engineered by Zora Solutions
          </p>
        </div>
      </div>
    </footer>
  );
}
