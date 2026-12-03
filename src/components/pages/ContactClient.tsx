"use client";

import React, { useState } from "react";
import { Building2, CheckCircle2, Mail, MapPin, Phone, Send } from "lucide-react";
import { SiteSettings } from "@/types";
import { useApp } from "@/context/AppProviders";
import { Band } from "@/components/motion/Motion";
import { PageHero } from "@/components/motion/Motion";

export function ContactClient({ settings }: { settings: SiteSettings }) {
  const { locale, notify } = useApp();
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    department: "Sales & B2B Quotes",
    subject: "",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          type:
            form.department === "Technical Abrasive Lab"
              ? "technical_consulting"
              : "contact",
        }),
      });
      if (res.ok) {
        setSubmitted(true);
        notify("Inquiry Transmitted", "Our B2B engineering desk has logged your request.");
        setForm({
          name: "",
          company: "",
          email: "",
          phone: "",
          department: "Sales & B2B Quotes",
          subject: "",
          message: "",
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)]">
      <PageHero
        eyebrow={locale === "it" ? "UFFICIO TECNICO E COMMERCIALE" : "DIRECT TECHNICAL & WHOLESALE DESK"}
        title={locale === "it" ? "Contatti" : "Contact Us"}
        subtitle={
          locale === "it"
            ? "Scrivici per preventivi, consulenza tecnica o supporto ordini. Rispondiamo entro un giorno lavorativo."
            : "Reach our team for quotes, technical advice or order support. We reply within one business day."
        }
      />

      <Band tone="a">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Corporate & Department Cards */}
          <div className="lg:col-span-5 space-y-6">
            <div className="surface-card rounded-[32px] p-7 space-y-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-600 text-white">
                  <Building2 className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-black uppercase">{settings.legalName}</h2>
                  <p className="font-mono text-xs text-[var(--text-secondary)]">
                    VAT / REG: {settings.vatId}
                  </p>
                </div>
              </div>

              <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                  <div>
                    <p className="font-bold">Italy office</p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {settings.headquartersAddress}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                  <div>
                    <p className="font-bold">Sri Lanka office</p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {settings.warehouseAddress}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                  <div className="space-y-1 text-xs">
                    <p>
                      <span className="text-[var(--text-secondary)]">Mobile / International: </span>
                      <a href={`tel:${settings.phonePrimary.replace(/[^+\d]/g, "")}`} className="font-mono font-bold hover:text-red-600">
                        {settings.phonePrimary}
                      </a>
                    </p>
                    {settings.phoneLandline && (
                      <p>
                        <span className="text-[var(--text-secondary)]">Landline: </span>
                        <a href={`tel:${settings.phoneLandline.replace(/[^+\d]/g, "")}`} className="font-mono font-bold hover:text-red-600">
                          {settings.phoneLandline}
                        </a>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Department Direct Channels */}
            <div className="surface-card rounded-[32px] p-7">
              <h3 className="text-xs font-black uppercase tracking-[0.3em] text-red-500">
                DEPARTMENTS
              </h3>
              <div className="mt-4 space-y-3">
                {[
                  { label: "Sales & B2B Quotes", email: settings.emailSales },
                  { label: "Technical Abrasive Lab", email: settings.emailTech },
                  { label: "Administration & Billing", email: settings.emailAdmin },
                ].map((dept) => (
                  <a
                    key={dept.label}
                    href={`mailto:${dept.email}`}
                    className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-4 transition hover:border-red-600"
                  >
                    <div>
                      <p className="text-xs font-black uppercase">{dept.label}</p>
                      <p className="font-mono text-xs text-red-500">{dept.email}</p>
                    </div>
                    <Mail className="h-4 w-4 text-[var(--text-secondary)]" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right Interactive B2B Inquiry Form */}
          <div className="lg:col-span-7">
            <div className="surface-card rounded-[36px] p-8 sm:p-10">
              <h2 className="text-2xl font-black uppercase tracking-tight">
                Submit B2B Quote or Technical Trial Request
              </h2>
              <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
                Logged directly into our Admin ERP queue for immediate engineer assignment.
              </p>

              {submitted && (
                <div className="mt-6 flex items-center gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-xs font-bold text-emerald-500">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <span>
                    Your request has been received by our engineering desk and is visible in the Admin Inquiries Inbox.
                  </span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 flex items-center justify-between text-[11px] font-black uppercase tracking-wider">
                      <span>Contact Name</span>
                      <span className="text-[9px] text-red-500">Required</span>
                    </label>
                    <input
                      required
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Dilum Perera"
                      className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm focus:border-red-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 flex items-center justify-between text-[11px] font-black uppercase tracking-wider">
                      <span>Company Name</span>
                      <span className="text-[9px] text-red-500">Required</span>
                    </label>
                    <input
                      required
                      type="text"
                      value={form.company}
                      onChange={(e) => setForm({ ...form, company: e.target.value })}
                      placeholder="Precision Metalworks Ltd"
                      className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm focus:border-red-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 flex items-center justify-between text-[11px] font-black uppercase tracking-wider">
                      <span>Corporate Email</span>
                      <span className="text-[9px] text-red-500">Required</span>
                    </label>
                    <input
                      required
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="procurement@company.com"
                      className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm focus:border-red-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[11px] font-black uppercase tracking-wider">
                      Phone / Direct Line
                    </label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+94 77 000 0000"
                      className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm focus:border-red-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-[11px] font-black uppercase tracking-wider">
                      Target Department
                    </label>
                    <select
                      value={form.department}
                      onChange={(e) => setForm({ ...form, department: e.target.value })}
                      className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm focus:border-red-600 focus:outline-none"
                    >
                      <option value="Sales & B2B Quotes">Sales & B2B Quotes</option>
                      <option value="Technical Abrasive Lab">Technical Abrasive Lab</option>
                      <option value="Custom Belt Conversion">Custom Belt Conversion</option>
                      <option value="Distributor Partnership">Distributor Partnership</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 flex items-center justify-between text-[11px] font-black uppercase tracking-wider">
                      <span>Subject / Alloy Material</span>
                      <span className="text-[9px] text-red-500">Required</span>
                    </label>
                    <input
                      required
                      type="text"
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      placeholder="304L INOX Weld Seam Grinding"
                      className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm focus:border-red-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 flex items-center justify-between text-[11px] font-black uppercase tracking-wider">
                    <span>Technical Specifications / Volume Needed</span>
                    <span className="text-[9px] text-red-500">Required</span>
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Specify dimensions, grit sizes, machine RPM, or monthly box consumption..."
                    className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm focus:border-red-600 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-red-600 py-4 text-xs font-black uppercase tracking-[0.2em] text-white transition hover:bg-red-700 disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  <span>{submitting ? "Transmitting..." : "Send Technical Inquiry"}</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </Band>
    </div>
  );
}
