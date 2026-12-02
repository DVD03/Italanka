"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Gauge,
  Layers,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  ShoppingCart,
} from "lucide-react";
import { Category, Product, ProductSku } from "@/types";
import { useApp } from "@/context/AppProviders";
import { Band } from "@/components/motion/Motion";
import { CtaBand } from "@/components/layout/CtaBand";
import { AbrasiveSvgRender } from "@/components/visuals/AbrasiveSvgRender";
import { ProductCard3D } from "@/components/products/ProductCard3D";
import { formatMoney, tText } from "@/lib/utils";

interface ProductDetailClientProps {
  product: Product;
  category?: Category;
  relatedProducts: Product[];
  currencySymbol: string;
}

export function ProductDetailClient({
  product,
  category,
  relatedProducts,
  currencySymbol,
}: ProductDetailClientProps) {
  const { locale, ui, addToCart, setIsCartOpen } = useApp();
  const [skuSearch, setSkuSearch] = useState("");
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  const getQty = (skuId: string) => quantities[skuId] ?? 1;

  const setQty = (skuId: string, nextVal: number) => {
    setQuantities((prev) => ({
      ...prev,
      [skuId]: Math.max(1, nextVal),
    }));
  };

  const filteredSkus = useMemo(() => {
    const q = skuSearch.trim().toLowerCase();
    if (!q) return product.skus;
    return product.skus.filter(
      (s) =>
        s.code.toLowerCase().includes(q) ||
        s.grit.toLowerCase().includes(q) ||
        s.dimensions.toLowerCase().includes(q)
    );
  }, [product.skus, skuSearch]);

  const handleOrderSku = (sku: ProductSku) => {
    const boxes = getQty(sku.id);
    addToCart(
      {
        productId: product.id,
        productName: tText(product.name, locale),
        productSlug: product.slug,
        skuId: sku.id,
        skuCode: sku.code,
        grit: sku.grit,
        dimensions: sku.dimensions,
        boxQty: sku.boxQty,
        boxesOrdered: boxes,
        unitPrice: sku.unitPrice,
      },
      boxes
    );
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)]">
      <Band tone="a" className="!pt-10">
        {/* Breadcrumb */}
        <div className="flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)]">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-2 text-[var(--text-primary)] transition hover:border-red-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{ui.backToProducts}</span>
          </Link>
          {category && (
            <>
              <span>/</span>
              <Link
                href={`/products?category=${category.slug}`}
                className="text-red-500 hover:underline"
              >
                {tText(category.name, locale)}
              </Link>
            </>
          )}
        </div>

        {/* Product Hero Split */}
        <div className="mt-8 grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Studio Preview */}
          <div className="lg:col-span-5">
            <div className="group surface-card relative flex aspect-square items-center justify-center overflow-hidden rounded-[40px] bg-[var(--bg-soft)] p-8">
              <AbrasiveSvgRender
                variant={product.visualVariant}
                imageUrl={product.imageUrl}
                alt={tText(product.name, locale)}
                className="h-full w-full"
              />
            </div>
          </div>

          {/* Right Technical Specs Summary */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            {category && (
              <p className="text-xs font-black uppercase tracking-[0.35em] text-red-600">
                {tText(category.name, locale)}
              </p>
            )}
            <h1 className="metallized-heading mt-3 text-3xl font-black uppercase leading-tight tracking-tight sm:text-5xl">
              {tText(product.name, locale)}
            </h1>

            {/* Clean Technical Metadata Line */}
            <div className="mt-4 flex flex-wrap gap-6 text-xs font-black uppercase tracking-wider">
              <span>
                {ui.brandLabel}: <span className="text-red-500">{product.brand}</span>
              </span>
              <span>
                {ui.grainLabel}:{" "}
                <span className="text-red-500">{tText(product.grainMaterial, locale)}</span>
              </span>
            </div>

            {/* Red Left-Bordered Engineering Narrative */}
            <div className="mt-6 border-l-4 border-red-600 pl-5">
              <p className="font-body text-base leading-relaxed text-[var(--text-secondary)]">
                {tText(product.description, locale)}
              </p>
            </div>

            {/* Technical Matrix Grid */}
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="surface-card rounded-2xl p-4">
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[var(--text-secondary)]">
                  <Layers className="h-3.5 w-3.5 text-red-500" />
                  <span>{ui.backingLabel}</span>
                </div>
                <p className="mt-1.5 text-xs font-bold">{tText(product.backing, locale)}</p>
              </div>
              <div className="surface-card rounded-2xl p-4">
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[var(--text-secondary)]">
                  <ShieldCheck className="h-3.5 w-3.5 text-red-500" />
                  <span>{ui.bondLabel}</span>
                </div>
                <p className="mt-1.5 text-xs font-bold">{tText(product.bondType, locale)}</p>
              </div>
              <div className="surface-card rounded-2xl p-4">
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[var(--text-secondary)]">
                  <Gauge className="h-3.5 w-3.5 text-red-500" />
                  <span>{ui.maxSpeedLabel}</span>
                </div>
                <p className="mt-1.5 font-mono text-xs font-bold">{product.maxRpm}</p>
              </div>
            </div>

            {/* Target Applications */}
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
              {product.applications.map((app) => (
                <span
                  key={app}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-red-500" />
                  <span>{app}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        </Band>
      <Band tone="b">
        {/* B2B Searchable Technical Specs & Box Pricing Table */}
        <section>
          <div className="surface-card overflow-hidden rounded-[36px]">
            <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] p-6 sm:flex-row sm:items-center sm:p-8">
              <div>
                <h2 className="text-xl font-black uppercase tracking-tight sm:text-2xl">
                  {ui.specsTableTitle}
                </h2>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Order in sealed industrial boxes. Automatic 15% volume discount on 10+ total boxes.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex w-full sm:w-80 items-center gap-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5">
                  <Search className="h-4 w-4 shrink-0 text-red-500" />
                  <input
                    type="text"
                    value={skuSearch}
                    onChange={(e) => setSkuSearch(e.target.value)}
                    placeholder={ui.searchSkuPlaceholder}
                    className="w-full bg-transparent font-mono text-xs uppercase placeholder:text-[var(--text-secondary)] focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setIsCartOpen(true)}
                  className="hidden md:inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] px-4 py-2.5 text-xs font-black uppercase tracking-wider hover:border-red-600"
                >
                  <ShoppingCart className="h-4 w-4 text-red-500" />
                  <span>Cart</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  <tr>
                    <th className="px-6 py-4">{ui.colItemCode}</th>
                    <th className="px-6 py-4">{ui.colSpecs}</th>
                    <th className="px-6 py-4">{ui.colPackUnit}</th>
                    <th className="px-6 py-4">{ui.colUnitPrice}</th>
                    <th className="px-6 py-4">{ui.colBoxTotal}</th>
                    <th className="px-6 py-4">{ui.colStock}</th>
                    <th className="px-6 py-4 text-right">{ui.colAction}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {filteredSkus.map((sku) => {
                    const boxPrice = sku.unitPrice * sku.boxQty;
                    const qty = getQty(sku.id);
                    return (
                      <tr
                        key={sku.id}
                        className="transition-colors hover:bg-red-600/[0.04]"
                      >
                        <td className="px-6 py-4 font-mono text-xs font-black text-red-500">
                          {sku.code}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-md bg-red-600/15 px-2.5 py-0.5 font-mono text-xs font-black text-red-500">
                              {sku.grit}
                            </span>
                            <span className="font-mono text-xs font-semibold">
                              {sku.dimensions}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex rounded-full border border-[var(--border-subtle)] px-3 py-1 font-mono text-xs font-bold">
                            {sku.unitLabel} ({sku.boxQty} pcs)
                          </span>
                        </td>
                        <td className="px-6 py-4 font-mono text-xs font-semibold text-[var(--text-secondary)]">
                          {formatMoney(sku.unitPrice, currencySymbol)}
                        </td>
                        <td className="px-6 py-4 font-mono text-sm font-black italic">
                          {formatMoney(boxPrice, currencySymbol)}
                        </td>
                        <td className="px-6 py-4">
                          {sku.stockBoxes > 10 ? (
                            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-emerald-500">
                              <span className="h-2 w-2 rounded-full bg-emerald-500" />
                              {sku.stockBoxes} Boxes
                            </span>
                          ) : sku.stockBoxes > 0 ? (
                            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-amber-500">
                              <span className="h-2 w-2 rounded-full bg-amber-500" />
                              Low ({sku.stockBoxes})
                            </span>
                          ) : (
                            <span className="font-mono text-xs font-bold text-zinc-500">
                              Lead Time 5d
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2.5">
                            <div className="inline-flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                              <button
                                type="button"
                                onClick={() => setQty(sku.id, qty - 1)}
                                className="px-2 py-1.5 hover:text-red-500"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="w-8 text-center font-mono text-xs font-bold">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => setQty(sku.id, qty + 1)}
                                className="px-2 py-1.5 hover:text-red-500"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleOrderSku(sku)}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--text-primary)] px-4 py-2 text-xs font-black uppercase tracking-wider text-[var(--bg-canvas)] transition hover:bg-red-600 hover:text-white"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              <span>{ui.addToCart}</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        </Band>
      <Band tone="a">
        {/* Related Products in Division */}
        {relatedProducts.length > 0 && (
          <section className="mt-20">
            <h2 className="metallized-heading text-2xl font-black uppercase tracking-tight sm:text-3xl">
              Related Series in This Division
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((rel) => (
                <ProductCard3D
                  key={rel.id}
                  product={rel}
                  currencySymbol={currencySymbol}
                />
              ))}
            </div>
          </section>
        )}
      </Band>
    <CtaBand />
    </div>
  );
}
