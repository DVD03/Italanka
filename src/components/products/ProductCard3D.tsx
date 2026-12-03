"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Layers } from "lucide-react";
import { Product } from "@/types";
import { AbrasiveSvgRender } from "@/components/visuals/AbrasiveSvgRender";
import { useApp } from "@/context/AppProviders";
import { formatMoney, tText } from "@/lib/utils";

interface ProductCard3DProps {
  product: Product;
  currencySymbol?: string;
}

export function ProductCard3D({ product, currencySymbol = "$" }: ProductCard3DProps) {
  const { locale } = useApp();

  const lowestUnitPrice =
    product.skus.length > 0
      ? Math.min(...product.skus.filter((s) => s.unitPrice > 0).map((s) => s.unitPrice))
      : 0;

  return (
    <Link href={`/products/${product.slug}`} className="group block card-3d-wrap">
      <article className="card-3d-body surface-card relative flex h-full flex-col overflow-hidden rounded-[32px] p-5 hover:border-red-600/50">
        {/* Studio Visual Frame */}
        <div className="mb-4 flex aspect-square w-full items-center justify-center rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-soft)] transition-colors duration-500 group-hover:bg-red-50/60">
          <AbrasiveSvgRender
            variant={product.visualVariant}
            imageUrl={product.imageUrl}
            alt={tText(product.name, locale)}
            className="h-full w-full"
          />
        </div>

        {/* Technical Copy */}
        <div className="flex flex-1 flex-col justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-red-500">
              {product.brand} — {tText(product.grainMaterial, locale)}
            </p>
            <h3 className="mt-1.5 line-clamp-2 text-lg font-black uppercase tracking-tight text-[var(--text-primary)] group-hover:text-red-500 transition-colors">
              {tText(product.name, locale)}
            </h3>
            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
              {tText(product.shortDescription, locale)}
            </p>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-secondary)]">
                From / Unit
              </p>
              <p className="font-mono text-base font-black text-[var(--text-primary)]">
                {formatMoney(lowestUnitPrice, currencySymbol)}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[var(--text-secondary)]">
                <Layers className="h-3 w-3 text-red-500" />
                {product.skus.length} SKUs
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--text-primary)] text-[var(--bg-canvas)] transition-transform group-hover:scale-110 group-hover:bg-red-600 group-hover:text-white">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}
