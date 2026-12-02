"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, CheckCircle2 } from "lucide-react";
import { useApp } from "@/context/AppProviders";

export default function SignUpPage() {
  const { notify } = useApp();
  const [registered, setRegistered] = useState(false);
  const [form, setForm] = useState({
    company: "",
    vatId: "",
    name: "",
    email: "",
    phone: "",
    sector: "Stainless Steel Fabrication",
  });

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "contact",
        name: form.name,
        company: form.company,
        email: form.email,
        phone: form.phone,
        department: "Trade Account Onboarding",
        subject: `New B2B Trade Account Application (${form.sector})`,
        message: `Company: ${form.company} | VAT/BRN: ${form.vatId} | Industry Sector: ${form.sector}`,
      }),
    });
    setRegistered(true);
    notify("Trade Account Requested", "Application forwarded to B2B Onboarding.");
  };

  return (
    <div className="industrial-grid flex min-h-[85vh] items-center justify-center px-6 py-16">
      <div className="surface-card w-full max-w-xl rounded-[36px] p-8 sm:p-10">
        <div className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.28em] text-red-500">
          <Building2 className="h-3.5 w-3.5" />
          <span>WHOLESALE & INDUSTRIAL ACCOUNT</span>
        </div>

        <h1 className="mt-4 text-3xl font-black uppercase tracking-tight">
          B2B Trade Registration
        </h1>
        <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
          Unlock distributor price lists, scheduled pallet deliveries, and 30-day credit invoicing.
        </p>

        {registered ? (
          <div className="mt-6 rounded-3xl border border-emerald-500/40 bg-emerald-500/10 p-6 space-y-4">
            <div className="flex items-center gap-2.5 text-emerald-500 font-black uppercase text-sm">
              <CheckCircle2 className="h-5 w-5" />
              <span>Trade Registration Submitted</span>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Your company registration is logged in our Admin ERP queue. You can immediately browse SKUs and submit orders.
            </p>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-full bg-red-600 px-6 py-3 text-xs font-black uppercase tracking-wider text-white"
            >
              <span>Explore Industrial Catalog</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <form onSubmit={handleRegister} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-black uppercase tracking-wider">
                  Company Legal Name
                </label>
                <input
                  required
                  type="text"
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm focus:border-red-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-black uppercase tracking-wider">
                  VAT / BRN Number
                </label>
                <input
                  required
                  type="text"
                  value={form.vatId}
                  onChange={(e) => setForm({ ...form, vatId: e.target.value })}
                  className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm focus:border-red-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-black uppercase tracking-wider">
                  Purchasing Manager Name
                </label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm focus:border-red-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-black uppercase tracking-wider">
                  Phone Number
                </label>
                <input
                  required
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm focus:border-red-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-black uppercase tracking-wider">
                  Work Email
                </label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm focus:border-red-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-black uppercase tracking-wider">
                  Industrial Sector
                </label>
                <select
                  value={form.sector}
                  onChange={(e) => setForm({ ...form, sector: e.target.value })}
                  className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm focus:border-red-600 focus:outline-none"
                >
                  <option value="Stainless Steel Fabrication">Stainless Steel Fabrication</option>
                  <option value="Heavy Structural Metalwork">Heavy Structural Metalwork</option>
                  <option value="Hardware & Tool Distributor">Hardware & Tool Distributor</option>
                  <option value="Automotive & Marine Refinishing">Automotive & Marine Refinishing</option>
                  <option value="Stone & Construction">Stone & Construction</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-red-600 py-4 text-xs font-black uppercase tracking-widest text-white hover:bg-red-700"
            >
              <span>Create Trade Account</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-xs text-[var(--text-secondary)]">
          Already registered?{" "}
          <Link href="/auth/signin" className="font-bold text-red-500 hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
