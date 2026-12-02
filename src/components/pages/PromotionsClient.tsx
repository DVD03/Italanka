"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Calendar, Check, Copy, Tag } from "lucide-react";
import { Product, Promotion } from "@/types";
import { useApp } from "@/context/AppProviders";
import { Band } from "@/components/motion/Motion";
import { CtaBand } from "@/components/layout/CtaBand";
import { PageHero } from "@/components/motion/Motion";
import { ProductCard3D } from "@/components/products/ProductCard3D";
import { tText } from "@/lib/utils";

interface PromotionsClientProps {
  promotions: Promotion[];
  featuredProducts: Product[];
  currencySymbol: string;
}

export function PromotionsClient({
  promotions,
  featuredProducts,
  currencySymbol,
}: PromotionsClientProps) {
  const { locale, notify } = useApp();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyCode = (promo: Promotion) => {
    navigator.clipboard?.writeText(promo.code);
    setCopiedId(promo.id);
    notify("Promo Code Copied", `${promo.code} ready to apply at B2B Checkout`);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)]">
      <PageHero
        eyebrow={locale === "it" ? "CAMPAGNE ATTIVE" : "ACTIVE TRADE CAMPAIGNS"}
        title={locale === "it" ? "Offerte Esclusive B2B" : "Exclusive B2B Promotions"}
        subtitle={
          locale === "it"
            ? "Sconti quantità dedicati a carpenterie, rivenditori e reparti produttivi."
            : "Volume tier rebates and seasonal production bundles for fabricators and wholesale partners."
        }
      />

      <Band tone="a">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {promotions.map((promo) => (
            <div
              key={promo.id}
              className="surface-card relative flex flex-col justify-between overflow-hidden rounded-[36px] p-8"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] font-black uppercase tracking-[0.25em] text-[var(--text-secondary)]">
                    {promo.badgeText}
                  </span>
                  <span className="font-mono text-2xl font-black text-red-500">
                    -{promo.discountPercent}%
                  </span>
                </div>

                <h2 className="mt-5 text-2xl font-black uppercase leading-tight tracking-tight">
                  {tText(promo.title, locale)}
                </h2>
                <p className="mt-2 text-xs font-bold uppercase tracking-wider text-red-500">
                  {tText(promo.subtitle, locale)}
                </p>
                <p className="mt-4 font-body text-sm leading-relaxed text-[var(--text-secondary)]">
                  {tText(promo.description, locale)}
                </p>
              </div>

              <div className="mt-8 space-y-4 border-t border-[var(--border-subtle)] pt-6">
                <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Tag className="h-3.5 w-3.5 text-red-500" />
                    Min Order: {promo.minBoxes} Boxes
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <Calendar className="h-3.5 w-3.5 text-red-500" />
                    Until {promo.validUntil}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => copyCode(promo)}
                    className="flex flex-1 items-center justify-between rounded-2xl border border-dashed border-red-600/50 bg-red-600/10 px-4 py-3 font-mono text-xs font-black text-red-500 transition hover:bg-red-600 hover:text-white"
                  >
                    <span>CODE: {promo.code}</span>
                    {copiedId === promo.id ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>

                  <Link
                    href={
                      promo.highlightProductSlug
                        ? `/products/${promo.highlightProductSlug}`
                        : promo.applicableCategorySlug
                        ? `/products?category=${promo.applicableCategorySlug}`
                        : "/products"
                    }
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--text-primary)] text-[var(--bg-canvas)] transition hover:bg-red-600 hover:text-white"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        </Band>
      <Band tone="b">
        <div>
          <h2 className="metallized-heading text-2xl font-black uppercase tracking-tight sm:text-4xl">
            Eligible High-Demand Series
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard3D
                key={product.id}
                product={product}
                currencySymbol={currencySymbol}
              />
            ))}
          </div>
        </div>
      </Band>
    <CtaBand tone="a" />
    </div>
  );
}
