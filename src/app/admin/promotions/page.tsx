"use client";

import React, { useEffect, useState } from "react";
import { Plus, Save, Tag, Trash2, X } from "lucide-react";
import { Promotion } from "@/types";
import { useApp } from "@/context/AppProviders";

export default function AdminPromotionsPage() {
  const { notify } = useApp();
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    code: "",
    titleEn: "",
    titleIt: "",
    subtitleEn: "",
    descriptionEn: "",
    discountPercent: 15,
    minBoxes: 5,
    validUntil: "2027-06-30",
    badgeText: "B2B OFFER",
  });

  const loadPromos = async () => {
    const res = await fetch("/api/promotions?all=true");
    if (res.ok) setPromotions(await res.json());
  };

  useEffect(() => {
    loadPromos();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/promotions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: form.code,
        title: { en: form.titleEn, it: form.titleIt || form.titleEn },
        subtitle: { en: form.subtitleEn, it: form.subtitleEn },
        description: { en: form.descriptionEn, it: form.descriptionEn },
        discountPercent: Number(form.discountPercent),
        minBoxes: Number(form.minBoxes),
        validUntil: form.validUntil,
        badgeText: form.badgeText,
        active: true,
      }),
    });
    if (res.ok) {
      notify("Promotion Created", form.code.toUpperCase());
      setShowForm(false);
      setForm({
        code: "",
        titleEn: "",
        titleIt: "",
        subtitleEn: "",
        descriptionEn: "",
        discountPercent: 15,
        minBoxes: 5,
        validUntil: "2027-06-30",
        badgeText: "B2B OFFER",
      });
      loadPromos();
    }
  };

  const toggleActive = async (promo: Promotion) => {
    const res = await fetch(`/api/promotions/${promo.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !promo.active }),
    });
    if (res.ok) {
      notify("Campaign Updated", `${promo.code} ${!promo.active ? "Activated" : "Paused"}`);
      loadPromos();
    }
  };

  const handleDelete = async (promo: Promotion) => {
    const res = await fetch(`/api/promotions/${promo.id}`, { method: "DELETE" });
    if (res.ok) {
      notify("Promotion Deleted", promo.code);
      loadPromos();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="metallized-heading text-3xl font-black uppercase tracking-tight">
            B2B Promotions & Discount Tiers
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Manage volume rebate codes applied on the public /promotions page and B2B checkout.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-2 rounded-full bg-red-600 px-6 py-3 text-xs font-black uppercase tracking-widest text-white hover:bg-red-700"
        >
          <Plus className="h-4 w-4" />
          <span>New Promo Code</span>
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="surface-card rounded-[32px] p-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black uppercase tracking-widest text-red-500">
              Launch New Trade Promotion
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-full border border-[var(--border-subtle)] p-2"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-[11px] font-black uppercase">Promo Code</label>
              <input
                required
                type="text"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="STEEL25"
                className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 font-mono text-sm uppercase"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-black uppercase">Discount (%)</label>
              <input
                required
                type="number"
                min={1}
                max={80}
                value={form.discountPercent}
                onChange={(e) => setForm({ ...form, discountPercent: Number(e.target.value) })}
                className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 font-mono text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-black uppercase">Min Boxes</label>
              <input
                required
                type="number"
                min={1}
                value={form.minBoxes}
                onChange={(e) => setForm({ ...form, minBoxes: Number(e.target.value) })}
                className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 font-mono text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-black uppercase">Valid Until</label>
              <input
                required
                type="date"
                value={form.validUntil}
                onChange={(e) => setForm({ ...form, validUntil: e.target.value })}
                className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 font-mono text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-black uppercase">
                Campaign Title (EN)
              </label>
              <input
                required
                type="text"
                value={form.titleEn}
                onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
                placeholder="25% Off Heavy Grinding Wheels"
                className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-black uppercase">Subtitle</label>
              <input
                required
                type="text"
                value={form.subtitleEn}
                onChange={(e) => setForm({ ...form, subtitleEn: e.target.value })}
                className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-black uppercase">Description</label>
            <textarea
              rows={2}
              value={form.descriptionEn}
              onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })}
              className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-red-600 px-6 py-2.5 text-xs font-black uppercase text-white"
          >
            <Save className="h-4 w-4" />
            <span>Publish Campaign</span>
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {promotions.map((promo) => (
          <div
            key={promo.id}
            className="surface-card flex flex-col justify-between rounded-3xl p-6"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono text-sm font-black text-red-500">
                  <Tag className="h-4 w-4" />
                  {promo.code}
                </span>
                <button
                  type="button"
                  onClick={() => toggleActive(promo)}
                  className={`rounded-full px-3 py-1 font-mono text-[10px] font-black uppercase ${
                    promo.active
                      ? "bg-emerald-500/15 text-emerald-500"
                      : "bg-zinc-500/20 text-zinc-400"
                  }`}
                >
                  {promo.active ? "Active" : "Paused"}
                </button>
              </div>

              <h3 className="mt-3 text-lg font-black uppercase">{promo.title.en}</h3>
              <p className="mt-2 text-xs text-[var(--text-secondary)]">
                {promo.description.en}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4 text-xs">
              <span className="font-mono font-bold">
                -{promo.discountPercent}% (Min {promo.minBoxes} boxes)
              </span>
              <button
                type="button"
                onClick={() => handleDelete(promo)}
                className="rounded-lg p-1.5 text-zinc-400 hover:text-red-500"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
