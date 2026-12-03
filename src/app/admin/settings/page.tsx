"use client";

import React, { useEffect, useState } from "react";
import { RotateCcw, Save } from "lucide-react";
import { SiteSettings } from "@/types";
import { useApp } from "@/context/AppProviders";

export default function AdminSettingsPage() {
  const { notify } = useApp();
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [saving, setSaving] = useState(false);

  const loadSettings = async () => {
    const res = await fetch("/api/settings");
    if (res.ok) setSettings(await res.json());
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        notify("Settings Saved", "Public storefront branding & tax settings updated.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleResetDemo = async () => {
    const res = await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reset" }),
    });
    if (res.ok) {
      notify("Database Reset", "Restored factory seed data.");
      loadSettings();
    }
  };

  if (!settings) {
    return (
      <div className="p-10 text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)]">
        Loading Corporate Configuration...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-8 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="metallized-heading text-3xl font-black uppercase tracking-tight">
            Corporate & Storefront Settings
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Configure brand identity, headquarters addresses, currency, VAT rate, and live announcement banners.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] px-5 py-3 text-xs font-black uppercase tracking-wider hover:border-red-600"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Demo DB</span>
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-red-600 px-6 py-3 text-xs font-black uppercase tracking-widest text-white hover:bg-red-700"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? "Saving..." : "Save Configuration"}</span>
          </button>
        </div>
      </div>

      {/* Brand & Fiscal */}
      <div className="surface-card rounded-[32px] p-7 space-y-5">
        <h2 className="text-sm font-black uppercase tracking-[0.2em] text-red-500">
          Brand Identity & Tax
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-[11px] font-black uppercase">
              Display Brand Name
            </label>
            <input
              type="text"
              value={settings.companyName}
              onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
              className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-black uppercase">
              Legal Entity Name
            </label>
            <input
              type="text"
              value={settings.legalName}
              onChange={(e) => setSettings({ ...settings, legalName: e.target.value })}
              className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-black uppercase">
              VAT / Registration ID
            </label>
            <input
              type="text"
              value={settings.vatId}
              onChange={(e) => setSettings({ ...settings, vatId: e.target.value })}
              className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 font-mono text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-[11px] font-black uppercase">
              Currency Symbol
            </label>
            <input
              type="text"
              value={settings.currencySymbol}
              onChange={(e) => setSettings({ ...settings, currencySymbol: e.target.value })}
              className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 font-mono text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-black uppercase">
              Currency Code
            </label>
            <input
              type="text"
              value={settings.currencyCode}
              onChange={(e) => setSettings({ ...settings, currencyCode: e.target.value })}
              className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 font-mono text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-black uppercase">VAT Rate (%)</label>
            <input
              type="number"
              step="0.1"
              value={settings.taxPercent}
              onChange={(e) =>
                setSettings({ ...settings, taxPercent: Number(e.target.value) })
              }
              className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 font-mono text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-black uppercase">
              ISO Certification
            </label>
            <input
              type="text"
              value={settings.isoStandard}
              onChange={(e) => setSettings({ ...settings, isoStandard: e.target.value })}
              className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 font-mono text-sm"
            />
          </div>
        </div>
      </div>

      {/* Contact & Locations */}
      <div className="surface-card rounded-[32px] p-7 space-y-5">
        <h2 className="text-sm font-black uppercase tracking-[0.2em] text-red-500">
          Direct Departments & Warehouses
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-[11px] font-black uppercase">Sales Email</label>
            <input
              type="email"
              value={settings.emailSales}
              onChange={(e) => setSettings({ ...settings, emailSales: e.target.value })}
              className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-black uppercase">
              Technical Lab Email
            </label>
            <input
              type="email"
              value={settings.emailTech}
              onChange={(e) => setSettings({ ...settings, emailTech: e.target.value })}
              className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-black uppercase">Mobile / International Phone</label>
            <input
              type="text"
              value={settings.phonePrimary}
              onChange={(e) => setSettings({ ...settings, phonePrimary: e.target.value })}
              className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-black uppercase">Landline Phone</label>
            <input
              type="text"
              value={settings.phoneLandline ?? ""}
              onChange={(e) => setSettings({ ...settings, phoneLandline: e.target.value })}
              className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-black uppercase">
              Italy Address
            </label>
            <input
              type="text"
              value={settings.headquartersAddress}
              onChange={(e) =>
                setSettings({ ...settings, headquartersAddress: e.target.value })
              }
              className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-black uppercase">
              Sri Lanka Address
            </label>
            <input
              type="text"
              value={settings.warehouseAddress}
              onChange={(e) =>
                setSettings({ ...settings, warehouseAddress: e.target.value })
              }
              className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-black uppercase">
            Top Announcement Banner (EN)
          </label>
          <input
            type="text"
            value={settings.announcementBanner.en}
            onChange={(e) =>
              setSettings({
                ...settings,
                announcementBanner: {
                  ...settings.announcementBanner,
                  en: e.target.value,
                },
              })
            }
            className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm"
          />
        </div>
      </div>
    </form>
  );
}
