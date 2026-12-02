"use client";

import React, { useState } from "react";
import { Briefcase, CheckCircle2, Clock, MapPin, Send } from "lucide-react";
import { CareerOpening } from "@/types";
import { useApp } from "@/context/AppProviders";
import { Band } from "@/components/motion/Motion";
import { CtaBand } from "@/components/layout/CtaBand";
import { PageHero } from "@/components/motion/Motion";
import { tText } from "@/lib/utils";

export function CareersClient({ careers }: { careers: CareerOpening[] }) {
  const { locale, notify } = useApp();
  const [selectedRole, setSelectedRole] = useState<string>(
    careers[0] ? careers[0].title.en : "Technical Sales Engineer"
  );
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    experienceYears: "3-5 Years",
    message: "",
  });
  const [sent, setSent] = useState(false);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "career",
        name: form.name,
        company: "Candidate Application",
        email: form.email,
        phone: form.phone,
        department: "Human Resources",
        roleApplied: selectedRole,
        experienceYears: form.experienceYears,
        subject: `Career Application: ${selectedRole}`,
        message: form.message,
      }),
    });

    if (res.ok) {
      setSent(true);
      notify("Application Submitted", `Logged for ${selectedRole}`);
      setForm({ name: "", email: "", phone: "", experienceYears: "3-5 Years", message: "" });
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)]">
      <PageHero
        eyebrow={locale === "it" ? "TALENTI E INGEGNERIA" : "INDUSTRIAL TALENT & ENGINEERING"}
        title={locale === "it" ? "Lavora Con Noi" : "Careers"}
        subtitle={
          locale === "it"
            ? "Unisciti ai nostri tecnici commerciali, specialisti di conversione nastri e team logistico B2B."
            : "Join our field sales engineers, belt conversion specialists, and B2B logistics team."
        }
      />

      <Band tone="a">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Open Positions */}
          <div className="lg:col-span-7 space-y-6">
            {careers.map((job) => {
              const roleName = tText(job.title, locale);
              const reqs = job.requirements[locale] || job.requirements.en;
              return (
                <div
                  key={job.id}
                  className="surface-card rounded-[32px] p-7 transition hover:border-red-600/50"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-[11px] font-black uppercase tracking-[0.25em] text-red-500">
                      {tText(job.department, locale)}
                    </span>
                    <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-red-500" />
                        {job.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-red-500" />
                        {job.employmentType}
                      </span>
                    </div>
                  </div>

                  <h2 className="mt-4 text-2xl font-black uppercase tracking-tight">
                    {roleName}
                  </h2>
                  <p className="mt-2 font-body text-sm leading-relaxed text-[var(--text-secondary)]">
                    {tText(job.summary, locale)}
                  </p>

                  <ul className="mt-5 space-y-2 text-xs text-[var(--text-primary)]">
                    {reqs.map((r) => (
                      <li key={r} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-500" />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => setSelectedRole(job.title.en)}
                    className="mt-6 inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] px-5 py-2.5 text-xs font-black uppercase tracking-wider hover:border-red-600 hover:text-red-500"
                  >
                    <Briefcase className="h-3.5 w-3.5" />
                    <span>Select Position to Apply</span>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Application Form */}
          <div className="lg:col-span-5">
            <div className="surface-card sticky top-28 rounded-[36px] p-8">
              <h3 className="text-xl font-black uppercase tracking-tight">
                Candidate Application
              </h3>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Applying for: <span className="font-bold text-red-500">{selectedRole}</span>
              </p>

              {sent && (
                <div className="mt-4 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-xs font-bold text-emerald-500">
                  Application logged in HR / Admin Portal. We will contact you shortly.
                </div>
              )}

              <form onSubmit={handleApply} className="mt-6 space-y-4">
                <div>
                  <label className="mb-1 block text-[11px] font-black uppercase tracking-wider">
                    Position
                  </label>
                  <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                    className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm focus:border-red-600 focus:outline-none"
                  >
                    {careers.map((c) => (
                      <option key={c.id} value={c.title.en}>
                        {c.title.en}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-black uppercase tracking-wider">
                    Full Name
                  </label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm focus:border-red-600 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-black uppercase tracking-wider">
                      Email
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
                      Phone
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

                <div>
                  <label className="mb-1 block text-[11px] font-black uppercase tracking-wider">
                    Industrial Experience
                  </label>
                  <select
                    value={form.experienceYears}
                    onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
                    className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm focus:border-red-600 focus:outline-none"
                  >
                    <option value="1-2 Years">1-2 Years</option>
                    <option value="3-5 Years">3-5 Years</option>
                    <option value="5-10 Years">5-10 Years</option>
                    <option value="10+ Years">10+ Years</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-black uppercase tracking-wider">
                    Experience Summary / Portfolio Link
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm focus:border-red-600 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-red-600 py-3.5 text-xs font-black uppercase tracking-widest text-white hover:bg-red-700"
                >
                  <Send className="h-4 w-4" />
                  <span>Submit Application</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </Band>
    <CtaBand />
    </div>
  );
}
