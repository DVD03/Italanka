"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowUp, ExternalLink, FolderKanban, Package, Pencil, Plus, Save, Star, X } from "lucide-react";
import { Category, CategoryVisualStyle, Product } from "@/types";
import { useApp } from "@/context/AppProviders";
import { DivisionGlyph, DivisionVisual } from "@/components/divisions/DivisionGlyph";
import { AdminPageHeader, ConfirmDeleteButton, EmptyState, SkeletonRows } from "@/components/admin/AdminUI";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { cn } from "@/lib/utils";

const STYLES: { value: CategoryVisualStyle; label: string }[] = [
  { value: "crimson-disc", label: "Flap disc" },
  { value: "zirconia-blue", label: "Cutting wheel" },
  { value: "belt-titanium", label: "Belt" },
  { value: "ceramic-amber", label: "Velcro disc" },
  { value: "nonwoven-copper", label: "Non-woven" },
  { value: "diamond-silver", label: "Diamond blade" },
  { value: "silicon-emerald", label: "Flap wheel" },
  { value: "pad-graphite", label: "Backing pad" },
];

const EMPTY_FORM = {
  nameEn: "",
  nameIt: "",
  subEn: "",
  subIt: "",
  descEn: "",
  descIt: "",
  slug: "",
  imageUrl: "",
  visualStyle: "crimson-disc" as CategoryVisualStyle,
  sortOrder: 1,
  featured: true,
};

const input =
  "w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-soft)] px-3.5 py-2.5 text-sm transition focus:border-red-400 focus:bg-white focus:outline-none";
const label = "mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]";

export default function AdminCategoriesPage() {
  const { notify } = useApp();
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const [cRes, pRes] = await Promise.all([
      fetch("/api/categories", { cache: "no-store" }),
      fetch("/api/products?all=true", { cache: "no-store" }),
    ]);
    if (cRes.ok) setCategories(await cRes.json());
    if (pRes.ok) setProducts(await pRes.json());
  };

  useEffect(() => {
    load();
  }, []);

  const sorted = useMemo(
    () => [...(categories ?? [])].sort((a, b) => a.sortOrder - b.sortOrder),
    [categories]
  );

  const productCount = (cat: Category) => products.filter((p) => p.categoryId === cat.id).length;
  const skuCount = (cat: Category) =>
    products.filter((p) => p.categoryId === cat.id).reduce((a, p) => a + p.skus.length, 0);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, sortOrder: sorted.length + 1 });
    setPanelOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditingId(cat.id);
    setForm({
      nameEn: cat.name.en,
      nameIt: cat.name.it,
      subEn: cat.subtitle.en,
      subIt: cat.subtitle.it,
      descEn: cat.description.en,
      descIt: cat.description.it,
      slug: cat.slug,
      imageUrl: cat.imageUrl || "",
      visualStyle: cat.visualStyle,
      sortOrder: cat.sortOrder,
      featured: cat.featured,
    });
    setPanelOpen(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nameEn.trim()) {
      notify("Name is required", "Add an English division name");
      return;
    }
    setSaving(true);
    const payload = {
      name: { en: form.nameEn, it: form.nameIt || form.nameEn },
      subtitle: { en: form.subEn, it: form.subIt || form.subEn },
      description: { en: form.descEn, it: form.descIt || form.descEn },
      slug: form.slug || undefined,
      imageUrl: form.imageUrl,
      visualStyle: form.visualStyle,
      sortOrder: Number(form.sortOrder) || 1,
      featured: form.featured,
    };
    try {
      const res = await fetch(editingId ? `/api/categories/${editingId}` : "/api/categories", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        notify(editingId ? "Division updated" : "Division created", form.nameEn);
        setPanelOpen(false);
        load();
      } else {
        notify("Could not save", "Please check the fields");
      }
    } finally {
      setSaving(false);
    }
  };

  const remove = async (cat: Category) => {
    const res = await fetch(`/api/categories/${cat.id}`, { method: "DELETE" });
    if (res.ok) {
      notify("Division removed", cat.name.en);
      load();
    } else {
      const data = await res.json().catch(() => ({}));
      notify("Cannot delete yet", data.error || "Division still has products");
    }
  };

  // Swap sort order with the neighbour to move a division up or down.
  const move = async (cat: Category, dir: -1 | 1) => {
    const idx = sorted.findIndex((c) => c.id === cat.id);
    const other = sorted[idx + dir];
    if (!other) return;
    await Promise.all([
      fetch(`/api/categories/${cat.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sortOrder: other.sortOrder }),
      }),
      fetch(`/api/categories/${other.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sortOrder: cat.sortOrder }),
      }),
    ]);
    load();
  };

  return (
    <div className="space-y-8">
      <AdminPageHeader
        eyebrow="Catalog"
        title="Divisions"
        description="Divisions group your products on the website: the Divisions menu, the home page and each division's own page. Change the order with the arrows."
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="btn-shine inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-glow transition hover:bg-red-700"
          >
            <Plus className="h-4 w-4" /> New division
          </button>
        }
      />

      {categories === null ? (
        <SkeletonRows rows={4} />
      ) : sorted.length === 0 ? (
        <EmptyState icon={FolderKanban} title="No divisions yet" body="Create your first division to start grouping products." />
      ) : (
        <motion.div layout className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
          <AnimatePresence initial={false}>
            {sorted.map((cat, i) => (
              <motion.div
                key={cat.id}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ type: "spring", stiffness: 300, damping: 32, delay: Math.min(i, 8) * 0.03 }}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white shadow-soft transition hover:shadow-lift"
              >
                <div className="relative">
                  <DivisionVisual style={cat.visualStyle} imageUrl={cat.imageUrl} alt={cat.name.en} className="aspect-[16/7]" />
                  <div className="absolute left-3 top-3 flex items-center gap-1.5">
                    <span className="rounded-lg bg-white/95 px-2 py-1 font-mono text-[11px] font-bold shadow-soft">
                      #{i + 1}
                    </span>
                    {cat.featured && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-2 py-1 text-[11px] font-semibold text-white">
                        <Star className="h-3 w-3" /> On home page
                      </span>
                    )}
                  </div>
                  <div className="absolute right-3 top-3 flex gap-1 opacity-0 transition group-hover:opacity-100">
                    <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => move(cat, -1)} className="rounded-lg bg-white/95 p-1.5 shadow-soft disabled:opacity-30">
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button type="button" aria-label="Move down" disabled={i === sorted.length - 1} onClick={() => move(cat, 1)} className="rounded-lg bg-white/95 p-1.5 shadow-soft disabled:opacity-30">
                      <ArrowDown className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start gap-3">
                    <DivisionGlyph style={cat.visualStyle} className="-mt-10 h-12 w-12 shrink-0" />
                    <p className="ml-auto font-mono text-[11px] text-[var(--text-muted)]">/divisions/{cat.slug}</p>
                  </div>
                  <h3 className="mt-3 text-lg font-black leading-tight">{cat.name.en}</h3>
                  <p className="text-xs text-[var(--text-muted)]">{cat.name.it}</p>
                  <p className="mt-2 text-xs font-semibold text-red-600">{cat.subtitle.en}</p>
                  <p className="mt-2 line-clamp-2 flex-1 text-sm text-[var(--text-secondary)]">{cat.description.en}</p>
                  <div className="mt-4 flex items-center gap-4 text-xs text-[var(--text-secondary)]">
                    <span className="inline-flex items-center gap-1.5">
                      <Package className="h-3.5 w-3.5 text-red-600" />
                      <b className="text-[var(--text-primary)]">{productCount(cat)}</b> products
                    </span>
                    <span>
                      <b className="text-[var(--text-primary)]">{skuCount(cat)}</b> SKUs
                    </span>
                  </div>
                  <div className="mt-4 flex items-center gap-2 border-t border-[var(--border-subtle)] pt-4">
                    <button
                      type="button"
                      onClick={() => openEdit(cat)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--ink)] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-red-600"
                    >
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </button>
                    <Link
                      href={`/divisions/${cat.slug}`}
                      target="_blank"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-semibold transition hover:border-red-300 hover:text-red-600"
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> View
                    </Link>
                    <div className="ml-auto">
                      <ConfirmDeleteButton compact onConfirm={() => remove(cat)} />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Slide-over editor */}
      <AnimatePresence>
        {panelOpen && (
          <div className="fixed inset-0 z-[90]">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPanelOpen(false)}
              className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            />
            <motion.form
              onSubmit={save}
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 36 }}
              className="absolute inset-y-0 right-0 flex w-full max-w-xl flex-col bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-5">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-red-600">
                    {editingId ? "Edit division" : "New division"}
                  </p>
                  <p className="text-lg font-black">{form.nameEn || "Untitled division"}</p>
                </div>
                <button type="button" onClick={() => setPanelOpen(false)} aria-label="Close" className="rounded-xl border border-[var(--border-subtle)] p-2">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
                <div>
                  <span className={label}>Icon</span>
                  <div className="grid grid-cols-4 gap-2">
                    {STYLES.map((s) => (
                      <button
                        key={s.value}
                        type="button"
                        onClick={() => setForm({ ...form, visualStyle: s.value })}
                        className={cn(
                          "flex flex-col items-center gap-1.5 rounded-xl border p-2.5 text-[11px] font-semibold transition",
                          form.visualStyle === s.value
                            ? "border-red-600 bg-red-50 text-red-700"
                            : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-red-200"
                        )}
                      >
                        <DivisionGlyph style={s.value} className="h-10 w-10" />
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className={label}>Name (English) *</label>
                    <input className={input} value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} required />
                  </div>
                  <div>
                    <label className={label}>Name (Italian)</label>
                    <input className={input} value={form.nameIt} onChange={(e) => setForm({ ...form, nameIt: e.target.value })} />
                  </div>
                  <div>
                    <label className={label}>Short tagline (English)</label>
                    <input className={input} value={form.subEn} onChange={(e) => setForm({ ...form, subEn: e.target.value })} />
                  </div>
                  <div>
                    <label className={label}>Short tagline (Italian)</label>
                    <input className={input} value={form.subIt} onChange={(e) => setForm({ ...form, subIt: e.target.value })} />
                  </div>
                </div>
                <div>
                  <label className={label}>Description (English)</label>
                  <textarea rows={3} className={input} value={form.descEn} onChange={(e) => setForm({ ...form, descEn: e.target.value })} />
                </div>
                <div>
                  <label className={label}>Description (Italian)</label>
                  <textarea rows={3} className={input} value={form.descIt} onChange={(e) => setForm({ ...form, descIt: e.target.value })} />
                </div>
                <div>
                  <ImageUploadField
                    label="Cover Image (Upload to Cloudinary or Paste URL)"
                    value={form.imageUrl}
                    onChange={(url) => setForm({ ...form, imageUrl: url })}
                    folder="italanka/divisions"
                    placeholder="https://…"
                  />
                  <DivisionVisual style={form.visualStyle} imageUrl={form.imageUrl || undefined} alt="Preview" className="mt-3 aspect-[16/7] rounded-xl border border-[var(--border-subtle)]" />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className={label}>Web address (slug)</label>
                    <input className={input} placeholder="auto from name" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
                  </div>
                  <div>
                    <label className={label}>Position</label>
                    <input type="number" min={1} className={input} value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} />
                  </div>
                </div>
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[var(--border-subtle)] p-3.5">
                  <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="h-4 w-4 accent-red-600" />
                  <span className="text-sm font-semibold">Show on the home page</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[var(--border-subtle)] px-6 py-4">
                <button type="button" onClick={() => setPanelOpen(false)} className="rounded-xl border border-[var(--border-subtle)] px-4 py-2.5 text-xs font-semibold">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-glow transition hover:bg-red-700 disabled:opacity-60"
                >
                  <Save className="h-4 w-4" /> {editingId ? "Save changes" : "Create division"}
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
