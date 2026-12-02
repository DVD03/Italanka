"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, Save, Trash2 } from "lucide-react";
import { Category, Product, ProductSku, ProductVisualVariant } from "@/types";
import { useApp } from "@/context/AppProviders";
import { AbrasiveSvgRender } from "@/components/visuals/AbrasiveSvgRender";

const VISUAL_VARIANTS: { value: ProductVisualVariant; label: string }[] = [
  { value: "flap-disc", label: "Flap Disc (Conical / Flat)" },
  { value: "cutting-wheel", label: "Bonded Cutting / Grinding Wheel" },
  { value: "sanding-belt", label: "Endless Abrasive Belt" },
  { value: "velcro-disc", label: "Multi-Hole Velcro Orbital Disc" },
  { value: "fiber-disc", label: "Vulcanized Fibre Cross-Slot Disc" },
  { value: "non-woven-wheel", label: "Non-Woven Satin Drum / Spiral Ring" },
  { value: "diamond-blade", label: "Laser Segmented Diamond Blade" },
  { value: "backing-pad", label: "Ventilated Ribbed Backing Pad" },
];

export function ProductEditorForm({ productId }: { productId?: string }) {
  const router = useRouter();
  const { notify } = useApp();
  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);

  const [nameEn, setNameEn] = useState("");
  const [nameIt, setNameIt] = useState("");
  const [shortEn, setShortEn] = useState("");
  const [shortIt, setShortIt] = useState("");
  const [descEn, setDescEn] = useState("");
  const [descIt, setDescIt] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [brand, setBrand] = useState("ITALANKA PRO");
  const [badge, setBadge] = useState("NEW SERIES");
  const [grainEn, setGrainEn] = useState("Micro-Crystalline Ceramic");
  const [grainIt, setGrainIt] = useState("Ceramico Microcristallino");
  const [backingEn, setBackingEn] = useState("Heavy Polyester Cloth");
  const [backingIt, setBackingIt] = useState("Tela Poliestere Pesante");
  const [bondEn, setBondEn] = useState("Full Synthetic Resin");
  const [bondIt, setBondIt] = useState("Doppia Resina Sintetica");
  const [maxRpm, setMaxRpm] = useState("13,300 RPM");
  const [appsInput, setAppsInput] = useState("Stainless Steel (INOX), Structural Steel");
  const [visualVariant, setVisualVariant] = useState<ProductVisualVariant>("flap-disc");
  const [imageUrl, setImageUrl] = useState("");
  const [featured, setFeatured] = useState(true);
  const [active, setActive] = useState(true);
  const [skus, setSkus] = useState<ProductSku[]>([
    {
      id: "sku-new-1",
      code: "ITA-NEW-060-125",
      grit: "P60",
      dimensions: "125 x 22.23 mm",
      boxQty: 10,
      unitLabel: "BOX",
      unitPrice: 2.5,
      stockBoxes: 50,
    },
  ]);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((cats: Category[]) => {
        setCategories(cats);
        if (!productId && cats.length > 0) {
          setCategoryId(cats[0].id);
        }
      });

    if (productId) {
      fetch(`/api/products/${productId}`)
        .then((r) => r.json())
        .then((prod: Product) => {
          setNameEn(prod.name.en);
          setNameIt(prod.name.it);
          setShortEn(prod.shortDescription.en);
          setShortIt(prod.shortDescription.it);
          setDescEn(prod.description.en);
          setDescIt(prod.description.it);
          setCategoryId(prod.categoryId);
          setBrand(prod.brand);
          setBadge(prod.badge || "");
          setGrainEn(prod.grainMaterial.en);
          setGrainIt(prod.grainMaterial.it);
          setBackingEn(prod.backing.en);
          setBackingIt(prod.backing.it);
          setBondEn(prod.bondType.en);
          setBondIt(prod.bondType.it);
          setMaxRpm(prod.maxRpm);
          setAppsInput(prod.applications.join(", "));
          setVisualVariant(prod.visualVariant);
          setImageUrl(prod.imageUrl || "");
          setFeatured(prod.featured);
          setActive(prod.active);
          setSkus(prod.skus);
        });
    }
  }, [productId]);

  const addSkuRow = () => {
    setSkus((prev) => [
      ...prev,
      {
        id: `sku-${Date.now()}`,
        code: `ITA-SKU-0${prev.length + 1}`,
        grit: "P80",
        dimensions: "125 x 22.23 mm",
        boxQty: 10,
        unitLabel: "BOX",
        unitPrice: 2.4,
        stockBoxes: 40,
      },
    ]);
  };

  const updateSku = (idx: number, field: keyof ProductSku, value: string | number) => {
    setSkus((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
    );
  };

  const removeSku = (idx: number) => {
    if (skus.length <= 1) return;
    setSkus((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      categoryId,
      name: { en: nameEn, it: nameIt || nameEn },
      shortDescription: { en: shortEn, it: shortIt || shortEn },
      description: { en: descEn, it: descIt || descEn },
      brand,
      badge,
      grainMaterial: { en: grainEn, it: grainIt || grainEn },
      backing: { en: backingEn, it: backingIt || backingEn },
      bondType: { en: bondEn, it: bondIt || bondEn },
      maxRpm,
      applications: appsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      visualVariant,
      imageUrl,
      featured,
      active,
      skus,
    };

    try {
      const res = await fetch(
        productId ? `/api/products/${productId}` : "/api/products",
        {
          method: productId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      if (res.ok) {
        notify(
          productId ? "Product Updated" : "Product Created",
          `${nameEn} (${skus.length} SKUs saved)`
        );
        router.push("/admin/products");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8 max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/products"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] hover:border-red-600"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="metallized-heading text-2xl font-black uppercase tracking-tight sm:text-3xl">
              {productId ? "Edit Product & SKU Matrix" : "Create New Abrasive Series"}
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Changes sync immediately to the live B2B catalog and product specification table.
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-red-600 px-7 py-3.5 text-xs font-black uppercase tracking-widest text-white hover:bg-red-700 disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? "Saving..." : "Save Product & SKUs"}</span>
        </button>
      </div>

      {/* Main Metadata + Visual Studio Preview */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8 surface-card rounded-[32px] p-7 space-y-5">
          <h2 className="text-sm font-black uppercase tracking-[0.2em] text-red-500">
            1. Bilingual Titles & Descriptions
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-black uppercase">
                Product Name (EN)
              </label>
              <input
                required
                type="text"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                placeholder="CERAMAX PRO Flap Disc"
                className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm focus:border-red-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-black uppercase">
                Product Name (IT)
              </label>
              <input
                type="text"
                value={nameIt}
                onChange={(e) => setNameIt(e.target.value)}
                placeholder="Disco Lamellare CERAMAX PRO"
                className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm focus:border-red-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-black uppercase">
                Short Summary (EN)
              </label>
              <input
                required
                type="text"
                value={shortEn}
                onChange={(e) => setShortEn(e.target.value)}
                className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm focus:border-red-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-black uppercase">
                Short Summary (IT)
              </label>
              <input
                type="text"
                value={shortIt}
                onChange={(e) => setShortIt(e.target.value)}
                className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm focus:border-red-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-black uppercase">
                Technical Description (EN)
              </label>
              <textarea
                rows={4}
                value={descEn}
                onChange={(e) => setDescEn(e.target.value)}
                className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm focus:border-red-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-black uppercase">
                Technical Description (IT)
              </label>
              <textarea
                rows={4}
                value={descIt}
                onChange={(e) => setDescIt(e.target.value)}
                className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm focus:border-red-600 focus:outline-none"
              />
            </div>
          </div>

          <h2 className="pt-3 text-sm font-black uppercase tracking-[0.2em] text-red-500">
            2. Engineering Specifications
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] font-black uppercase">Division</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm focus:border-red-600 focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name.en}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-black uppercase">Brand</label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm focus:border-red-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-black uppercase">Badge Pill</label>
              <input
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                placeholder="BESTSELLER / OSA CERTIFIED"
                className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm focus:border-red-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] font-black uppercase">
                Abrasive Grain (EN)
              </label>
              <input
                type="text"
                value={grainEn}
                onChange={(e) => setGrainEn(e.target.value)}
                className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm focus:border-red-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-black uppercase">Backing (EN)</label>
              <input
                type="text"
                value={backingEn}
                onChange={(e) => setBackingEn(e.target.value)}
                className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm focus:border-red-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-black uppercase">Max Speed</label>
              <input
                type="text"
                value={maxRpm}
                onChange={(e) => setMaxRpm(e.target.value)}
                className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm focus:border-red-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-black uppercase">
              Target Alloy Applications (Comma separated)
            </label>
            <input
              type="text"
              value={appsInput}
              onChange={(e) => setAppsInput(e.target.value)}
              className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm focus:border-red-600 focus:outline-none"
            />
          </div>
        </div>

        {/* Right Studio Visual Config */}
        <div className="lg:col-span-4 surface-card rounded-[32px] p-7 space-y-5">
          <h2 className="text-sm font-black uppercase tracking-[0.2em] text-red-500">
            Studio Render & Visibility
          </h2>

          <div className="aspect-square w-full overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-soft)]">
            <AbrasiveSvgRender
              variant={visualVariant}
              imageUrl={imageUrl}
              className="h-full w-full"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-black uppercase">
              CAD / Studio Vector Variant
            </label>
            <select
              value={visualVariant}
              onChange={(e) => setVisualVariant(e.target.value as ProductVisualVariant)}
              className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-xs font-bold focus:border-red-600 focus:outline-none"
            >
              {VISUAL_VARIANTS.map((v) => (
                <option key={v.value} value={v.value}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-black uppercase">
              Custom Photo URL (Optional Override)
            </label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-xs focus:border-red-600 focus:outline-none"
            />
          </div>

          <div className="space-y-3 pt-2">
            <label className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] p-3.5 cursor-pointer">
              <span className="text-xs font-black uppercase">Published on Storefront</span>
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
                className="h-4 w-4 accent-red-600"
              />
            </label>
            <label className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] p-3.5 cursor-pointer">
              <span className="text-xs font-black uppercase">Highlight on Homepage</span>
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="h-4 w-4 accent-red-600"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Multi-SKU Matrix Builder */}
      <div className="surface-card rounded-[32px] p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-black uppercase tracking-[0.2em] text-red-500">
              3. B2B Multi-SKU Pricing & Stock Matrix ({skus.length} Variants)
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Add every grit, diameter, and box packaging combination for this product.
            </p>
          </div>
          <button
            type="button"
            onClick={addSkuRow}
            className="inline-flex items-center gap-1.5 rounded-full border border-red-600/50 bg-red-600/10 px-4 py-2 text-xs font-black uppercase text-red-500 hover:bg-red-600 hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add SKU Variant</span>
          </button>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--border-subtle)] font-mono uppercase text-[var(--text-secondary)]">
              <tr>
                <th className="px-3 py-3">Item Code</th>
                <th className="px-3 py-3">Grit</th>
                <th className="px-3 py-3">Dimensions</th>
                <th className="px-3 py-3">Pack Label</th>
                <th className="px-3 py-3">Pcs / Box</th>
                <th className="px-3 py-3">Unit Price ($)</th>
                <th className="px-3 py-3">Stock Boxes</th>
                <th className="px-3 py-3 text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {skus.map((sku, idx) => (
                <tr key={sku.id}>
                  <td className="px-2 py-2.5">
                    <input
                      required
                      type="text"
                      value={sku.code}
                      onChange={(e) => updateSku(idx, "code", e.target.value)}
                      className="w-36 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-2 font-mono text-xs font-bold text-red-500"
                    />
                  </td>
                  <td className="px-2 py-2.5">
                    <input
                      required
                      type="text"
                      value={sku.grit}
                      onChange={(e) => updateSku(idx, "grit", e.target.value)}
                      className="w-24 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-2 font-mono text-xs"
                    />
                  </td>
                  <td className="px-2 py-2.5">
                    <input
                      required
                      type="text"
                      value={sku.dimensions}
                      onChange={(e) => updateSku(idx, "dimensions", e.target.value)}
                      className="w-40 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-2 font-mono text-xs"
                    />
                  </td>
                  <td className="px-2 py-2.5">
                    <input
                      type="text"
                      value={sku.unitLabel}
                      onChange={(e) => updateSku(idx, "unitLabel", e.target.value)}
                      className="w-24 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-2 font-mono text-xs uppercase"
                    />
                  </td>
                  <td className="px-2 py-2.5">
                    <input
                      required
                      type="number"
                      min={1}
                      value={sku.boxQty}
                      onChange={(e) => updateSku(idx, "boxQty", Number(e.target.value))}
                      className="w-20 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-2 font-mono text-xs"
                    />
                  </td>
                  <td className="px-2 py-2.5">
                    <input
                      required
                      type="number"
                      step="0.01"
                      min={0}
                      value={sku.unitPrice}
                      onChange={(e) => updateSku(idx, "unitPrice", Number(e.target.value))}
                      className="w-24 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-2 font-mono text-xs"
                    />
                  </td>
                  <td className="px-2 py-2.5">
                    <input
                      required
                      type="number"
                      min={0}
                      value={sku.stockBoxes}
                      onChange={(e) => updateSku(idx, "stockBoxes", Number(e.target.value))}
                      className="w-24 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-2 font-mono text-xs"
                    />
                  </td>
                  <td className="px-2 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => removeSku(idx)}
                      disabled={skus.length <= 1}
                      className="rounded-lg p-2 text-zinc-400 hover:text-red-500 disabled:opacity-30"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </form>
  );
}
