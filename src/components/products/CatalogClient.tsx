"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpDown, ChevronDown, ChevronLeft, ChevronRight, LayoutGrid, Search, SlidersHorizontal, X } from "lucide-react";
import { Category, Product } from "@/types";
import { useApp } from "@/context/AppProviders";
import { Band } from "@/components/motion/Motion";
import { CtaBand } from "@/components/layout/CtaBand";
import { ProductCard3D } from "@/components/products/ProductCard3D";
import { cn, tText } from "@/lib/utils";
import { PageHero } from "@/components/motion/Motion";

interface CatalogClientProps {
  categories: Category[];
  products: Product[];
  currencySymbol: string;
  initialCategory: string;
  initialQuery: string;
  initialBrand?: string;
}

const ITEMS_PER_PAGE = 8;

export function CatalogClient({
  categories,
  products,
  currencySymbol,
  initialCategory,
  initialQuery,
  initialBrand = "ALL",
}: CatalogClientProps) {
  const { locale, ui } = useApp();
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedBrand, setSelectedBrand] = useState(initialBrand);
  const [sortBy, setSortBy] = useState<"featured" | "price_asc" | "price_desc" | "skus">(
    "featured"
  );
  const [page, setPage] = useState(1);

  const brands = useMemo(() => {
    const set = new Set(products.map((p) => p.brand));
    return ["ALL", ...Array.from(set)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matched = products.filter((p) => {
      if (
        selectedCategory !== "all" &&
        p.categorySlug !== selectedCategory &&
        p.categoryId !== selectedCategory
      ) {
        return false;
      }
      if (selectedBrand !== "ALL" && p.brand !== selectedBrand) {
        return false;
      }
      if (!q) return true;

      const inTitle =
        p.name.en.toLowerCase().includes(q) || p.name.it.toLowerCase().includes(q);
      const inGrain =
        p.grainMaterial.en.toLowerCase().includes(q) ||
        p.grainMaterial.it.toLowerCase().includes(q);
      const inBrand = p.brand.toLowerCase().includes(q);
      const inApps = p.applications.some((a) => a.toLowerCase().includes(q));
      const inSkus = p.skus.some(
        (s) =>
          s.code.toLowerCase().includes(q) ||
          s.grit.toLowerCase().includes(q) ||
          s.dimensions.toLowerCase().includes(q)
      );

      return inTitle || inGrain || inBrand || inApps || inSkus;
    });

    return [...matched].sort((a, b) => {
      const minA = a.skus.length ? Math.min(...a.skus.filter((s) => s.unitPrice > 0).map((s) => s.unitPrice)) : 0;
      const minB = b.skus.length ? Math.min(...b.skus.filter((s) => s.unitPrice > 0).map((s) => s.unitPrice)) : 0;

      if (sortBy === "price_asc") return minA - minB;
      if (sortBy === "price_desc") return minB - minA;
      if (sortBy === "skus") return b.skus.length - a.skus.length;
      return Number(b.featured) - Number(a.featured);
    });
  }, [products, selectedCategory, selectedBrand, searchQuery, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filteredProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleCategoryChange = (slug: string) => {
    setSelectedCategory(slug);
    setPage(1);
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: products.length };
    for (const c of categories) {
      counts[c.slug] = products.filter((p) => p.categorySlug === c.slug || p.categoryId === c.id).length;
    }
    return counts;
  }, [products, categories]);

  const hasFilters = selectedCategory !== "all" || selectedBrand !== "ALL" || searchQuery.trim() !== "";
  const resetFilters = () => {
    setSelectedCategory("all");
    setSelectedBrand("ALL");
    setSearchQuery("");
    setPage(1);
  };

  const stripRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);
  const updateArrows = useCallback(() => {
    const el = stripRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);
  useEffect(() => {
    updateArrows();
    window.addEventListener("resize", updateArrows);
    return () => window.removeEventListener("resize", updateArrows);
  }, [updateArrows, categories]);
  useEffect(() => {
    const el = stripRef.current;
    const active = el?.querySelector<HTMLElement>("button.bg-red-600");
    if (el && active) {
      const left = active.offsetLeft - el.clientWidth / 2 + active.clientWidth / 2;
      el.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
    }
  }, [selectedCategory]);
  const scrollDivisions = (dir: 1 | -1) => {
    const el = stripRef.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)]">
      {/* Catalog Hero Banner */}
      <PageHero eyebrow={ui.catalogEyebrow} title={ui.catalogTitle}>
        <div className="mx-auto mt-8 flex max-w-2xl items-center gap-3 rounded-full border border-[var(--border-strong)] bg-white px-5 py-3.5 shadow-soft transition focus-within:border-red-600 focus-within:shadow-glow">
          <Search className="h-5 w-5 shrink-0 text-red-600" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder={ui.searchCatalogPlaceholder}
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="text-[var(--text-muted)] hover:text-red-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </PageHero>

      {/* Filter toolbar */}
      <Band tone="b" className="!py-8">
        <div className="surface-card overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-soft">
          {/* Division row */}
          <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4 py-4 sm:px-6">
            <span className="hidden shrink-0 items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--text-muted)] md:inline-flex">
              <LayoutGrid className="h-4 w-4 text-red-600" />
              Division
            </span>
            <button
              type="button"
              aria-label="Scroll divisions left"
              onClick={() => scrollDivisions(-1)}
              className={cn(
                "hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] transition hover:border-red-600 hover:text-red-600 sm:flex",
                !canLeft && "pointer-events-none opacity-30"
              )}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="relative min-w-0 flex-1">
              <div
                ref={stripRef}
                onScroll={updateArrows}
                className="no-scrollbar flex gap-2 overflow-x-auto scroll-smooth"
              >
                {[{ id: "all", slug: "all", label: locale === "it" ? "Tutte le divisioni" : "All divisions" }, ...categories.map((c) => ({ id: c.id, slug: c.slug, label: tText(c.name, locale) }))].map((d) => {
                  const active = selectedCategory === d.slug;
                  const count = categoryCounts[d.slug] ?? 0;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => handleCategoryChange(d.slug)}
                      className={cn(
                        "group inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border px-3.5 py-2 text-[13px] font-semibold transition",
                        active
                          ? "border-red-600 bg-red-600 text-white shadow-md"
                          : "border-[var(--border-subtle)] bg-[var(--bg-soft)] text-[var(--text-secondary)] hover:border-red-600/50 hover:text-[var(--text-primary)]"
                      )}
                    >
                      {d.label}
                      <span
                        className={cn(
                          "rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
                          active ? "bg-white/20 text-white" : "bg-[var(--bg-card)] text-[var(--text-muted)]"
                        )}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className={cn("pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-[var(--bg-card)] to-transparent transition-opacity", canLeft ? "opacity-100" : "opacity-0")} />
              <div className={cn("pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[var(--bg-card)] to-transparent transition-opacity", canRight ? "opacity-100" : "opacity-0")} />
            </div>
            <button
              type="button"
              aria-label="Scroll divisions right"
              onClick={() => scrollDivisions(1)}
              className={cn(
                "hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] transition hover:border-red-600 hover:text-red-600 sm:flex",
                !canRight && "pointer-events-none opacity-30"
              )}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Brand + sort row */}
          <div className="flex flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <span className="inline-flex shrink-0 items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                <SlidersHorizontal className="h-4 w-4 text-red-600" />
                Brand
              </span>
              <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-xl bg-[var(--bg-soft)] p-1">
                {brands.map((brand) => (
                  <button
                    key={brand}
                    type="button"
                    onClick={() => {
                      setSelectedBrand(brand);
                      setPage(1);
                    }}
                    className={cn(
                      "shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                      selectedBrand === brand
                        ? "bg-[var(--bg-card)] text-red-600 shadow-sm"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    {brand === "ALL" ? "All brands" : brand}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 lg:justify-end">
              <p className="text-sm text-[var(--text-secondary)]">
                <span className="font-bold text-[var(--text-primary)]">{filteredProducts.length}</span>{" "}
                {filteredProducts.length === 1 ? "product series" : "product series"}
              </p>
              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-red-600 transition hover:bg-red-600/10"
                >
                  <X className="h-3.5 w-3.5" /> Clear
                </button>
              )}
              <label className="relative inline-flex items-center">
                <ArrowUpDown className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[var(--text-muted)]" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="appearance-none rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] py-2 pl-8 pr-9 text-xs font-semibold text-[var(--text-primary)] transition focus:border-red-600 focus:outline-none"
                >
                  <option value="featured">Featured first</option>
                  <option value="price_asc">Price: low to high</option>
                  <option value="price_desc">Price: high to low</option>
                  <option value="skus">Most variants</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 h-3.5 w-3.5 text-[var(--text-muted)]" />
              </label>
            </div>
          </div>
        </div>
      </Band>
      <Band tone="a" className="!pt-10">
        {/* 4-Column 3D Product Grid */}
        {paginated.length === 0 ? (
          <div className="surface-card mt-12 rounded-[32px] p-16 text-center">
            <p className="text-lg font-black uppercase">
              No matching abrasive series found
            </p>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Try clearing active filters or searching by grit size (e.g. P40, P80, 125mm).
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setSelectedBrand("ALL");
                setSearchQuery("");
              }}
              className="mt-6 rounded-full bg-red-600 px-6 py-3 text-xs font-black uppercase tracking-widest text-white"
            >
              Reset Catalog Filters
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {paginated.map((product) => (
              <ProductCard3D
                key={product.id}
                product={product}
                currencySymbol={currencySymbol}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-14 flex items-center justify-center gap-2">
            {Array.from({ length: totalPages }).map((_, idx) => {
              const pNum = idx + 1;
              return (
                <button
                  key={pNum}
                  type="button"
                  onClick={() => setPage(pNum)}
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-full font-mono text-xs font-black transition",
                    currentPage === pNum
                      ? "bg-red-600 text-white"
                      : "border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-red-600/50"
                  )}
                >
                  {pNum}
                </button>
              );
            })}
          </div>
        )}
      </Band>
    <CtaBand />
    </div>
  );
}
