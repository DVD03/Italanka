"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Edit3, ExternalLink, Plus, Search, Trash2 } from "lucide-react";
import { Category, Product } from "@/types";
import { useApp } from "@/context/AppProviders";
import { AbrasiveSvgRender } from "@/components/visuals/AbrasiveSvgRender";
import { formatMoney } from "@/lib/utils";

export default function AdminProductsPage() {
  const { notify } = useApp();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    const [pRes, cRes] = await Promise.all([
      fetch("/api/products?all=true"),
      fetch("/api/categories"),
    ]);
    if (pRes.ok) setProducts(await pRes.json());
    if (cRes.ok) setCategories(await cRes.json());
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const toggleActive = async (prod: Product) => {
    const res = await fetch(`/api/products/${prod.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !prod.active }),
    });
    if (res.ok) {
      notify("Visibility Updated", `${prod.name.en} is now ${!prod.active ? "Active" : "Hidden"}`);
      loadData();
    }
  };

  const handleDelete = async (prod: Product) => {
    const res = await fetch(`/api/products/${prod.id}`, { method: "DELETE" });
    if (res.ok) {
      notify("Product Deleted", prod.name.en);
      loadData();
    }
  };

  const filtered = products.filter((p) => {
    if (catFilter !== "all" && p.categoryId !== catFilter && p.categorySlug !== catFilter) {
      return false;
    }
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.en.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.skus.some((s) => s.code.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="metallized-heading text-3xl font-black uppercase tracking-tight">
            Products & SKU Inventory
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Create new abrasive series, manage multi-SKU pricing matrices, or adjust warehouse box stock.
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 rounded-full bg-red-600 px-6 py-3 text-xs font-black uppercase tracking-widest text-white hover:bg-red-700"
        >
          <Plus className="h-4 w-4" />
          <span>New Abrasive Series</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="surface-card flex flex-wrap items-center justify-between gap-4 rounded-3xl p-4">
        <div className="flex flex-1 min-w-[240px] items-center gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5">
          <Search className="h-4 w-4 text-red-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product title, brand, or SKU code..."
            className="w-full bg-transparent text-xs focus:outline-none"
          />
        </div>

        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-xs font-bold uppercase focus:border-red-600 focus:outline-none"
        >
          <option value="all">All Divisions</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name.en}
            </option>
          ))}
        </select>
      </div>

      {/* Products Table */}
      <div className="surface-card overflow-hidden rounded-[32px]">
        {loading ? (
          <div className="p-12 text-center text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)]">
            Loading Catalog Inventory...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 font-mono text-[11px] uppercase text-[var(--text-secondary)]">
                <tr>
                  <th className="px-6 py-4">Product Series</th>
                  <th className="px-6 py-4">Brand</th>
                  <th className="px-6 py-4">SKUs & Stock</th>
                  <th className="px-6 py-4">Base Price</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filtered.map((prod) => {
                  const totalStock = prod.skus.reduce((s, k) => s + k.stockBoxes, 0);
                  const minPrice = prod.skus.length
                    ? Math.min(...prod.skus.map((s) => s.unitPrice))
                    : 0;
                  return (
                    <tr key={prod.id} className="hover:bg-red-600/[0.03]">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3.5">
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-soft)]">
                            <AbrasiveSvgRender
                              variant={prod.visualVariant}
                              imageUrl={prod.imageUrl}
                              className="h-full w-full"
                            />
                          </div>
                          <div>
                            <p className="font-extrabold text-sm">{prod.name.en}</p>
                            <p className="font-mono text-[11px] text-[var(--text-secondary)]">
                              /{prod.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs font-bold uppercase">{prod.brand}</td>
                      <td className="px-6 py-4 font-mono text-xs">
                        <span className="font-bold text-red-500">{prod.skus.length} SKUs</span>
                        <span className="block text-[var(--text-secondary)]">
                          {totalStock} Boxes Total
                        </span>
                      </td>
                      <td className="px-6 py-4 font-mono text-xs font-bold">
                        {formatMoney(minPrice)}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          type="button"
                          onClick={() => toggleActive(prod)}
                          className={`rounded-full px-3 py-1 font-mono text-[10px] font-black uppercase ${
                            prod.active
                              ? "bg-emerald-500/15 text-emerald-500"
                              : "bg-zinc-500/20 text-zinc-400"
                          }`}
                        >
                          {prod.active ? "Active" : "Hidden"}
                        </button>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/products/${prod.slug}`}
                            className="rounded-xl border border-[var(--border-subtle)] p-2 text-[var(--text-secondary)] hover:border-red-600 hover:text-[var(--text-primary)]"
                            title="Preview on Storefront"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                          <Link
                            href={`/admin/products/${prod.id}`}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--text-primary)] px-3 py-2 text-xs font-black uppercase text-[var(--bg-canvas)] hover:bg-red-600 hover:text-white"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            <span>Edit</span>
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(prod)}
                            className="rounded-xl border border-[var(--border-subtle)] p-2 text-zinc-400 hover:border-red-600 hover:text-red-500"
                            title="Delete Product"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
