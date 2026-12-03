"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Eye, EyeOff, Loader2 } from "lucide-react";
import { useApp } from "@/context/AppProviders";
import { AuthShell, Field, authInputCls, safeNext } from "@/components/auth/AuthShell";
import { cn } from "@/lib/utils";

const SECTORS = [
  "Metal fabrication",
  "Stainless steel processing",
  "Hardware & tool distributor",
  "Automotive & body shop",
  "Wood & furniture",
  "Stone & construction",
  "Other",
];

export default function SignUpPage() {
  const router = useRouter();
  const { locale, customer, refreshCustomer, notify } = useApp();
  const it = locale === "it";
  const [form, setForm] = useState({
    company: "",
    vatNumber: "",
    name: "",
    phone: "",
    email: "",
    country: "",
    sector: SECTORS[0],
    password: "",
  });
  const [accept, setAccept] = useState(false);
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (customer) router.replace(safeNext("/account"));
  }, [customer, router]);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const pw = form.password;
  const checks = [
    { ok: pw.length >= 8, label: it ? "Almeno 8 caratteri" : "At least 8 characters" },
    { ok: /[A-Za-z]/.test(pw) && /\d/.test(pw), label: it ? "Lettere e numeri" : "Letters and numbers" },
  ];

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (pw.length < 8) {
      setError(it ? "La password deve avere almeno 8 caratteri." : "Password must be at least 8 characters.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/account/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || (it ? "Registrazione non riuscita." : "Sign up failed."));
        setLoading(false);
        return;
      }
      await refreshCustomer();
      notify(it ? "Account creato" : "Account created", form.company);
      router.replace(safeNext("/account"));
    } catch {
      setError(it ? "Errore di rete. Riprova." : "Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <AuthShell
      eyebrow={it ? "Account trade B2B" : "B2B trade account"}
      title={it ? "Crea il tuo account" : "Create your account"}
      subtitle={
        it
          ? "Registrati in un minuto per ordinare, chiedere preventivi e seguire i tuoi ordini."
          : "Sign up in a minute to order, request quotes and track your orders."
      }
      footer={
        <>
          {it ? "Hai già un account?" : "Already have an account?"}{" "}
          <Link href="/auth/signin" className="font-bold text-red-600 hover:underline">
            {it ? "Accedi" : "Sign in"}
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={it ? "Ragione sociale" : "Company name"}>
            <input required autoComplete="organization" value={form.company} onChange={set("company")} className={authInputCls} />
          </Field>
          <Field label={it ? "P. IVA / BRN" : "VAT / BRN number"}>
            <input value={form.vatNumber} onChange={set("vatNumber")} placeholder={it ? "Facoltativo" : "Optional"} className={authInputCls} />
          </Field>
          <Field label={it ? "Nome e cognome" : "Your name"}>
            <input required autoComplete="name" value={form.name} onChange={set("name")} className={authInputCls} />
          </Field>
          <Field label={it ? "Telefono" : "Phone"}>
            <input type="tel" required autoComplete="tel" value={form.phone} onChange={set("phone")} className={authInputCls} />
          </Field>
          <Field label="Email" className="sm:col-span-2">
            <input type="email" required autoComplete="email" value={form.email} onChange={set("email")} placeholder="name@company.com" className={authInputCls} />
          </Field>
          <Field label={it ? "Paese" : "Country"}>
            <input required autoComplete="country-name" value={form.country} onChange={set("country")} className={authInputCls} />
          </Field>
          <Field label={it ? "Settore" : "Industry"}>
            <select value={form.sector} onChange={set("sector")} className={authInputCls}>
              {SECTORS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
          <Field label="Password" className="sm:col-span-2">
            <span className="relative block">
              <input
                type={show ? "text" : "password"}
                required
                minLength={8}
                autoComplete="new-password"
                value={form.password}
                onChange={set("password")}
                className={authInputCls + " pr-12"}
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                aria-label={show ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[var(--text-muted)] transition hover:text-[var(--text-primary)]"
              >
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </span>
            <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              {checks.map((c) => (
                <span key={c.label} className={cn("flex items-center gap-1.5 text-xs", c.ok ? "text-emerald-600" : "text-[var(--text-muted)]")}>
                  <Check className="h-3.5 w-3.5" />
                  {c.label}
                </span>
              ))}
            </span>
          </Field>
        </div>

        <label className="flex cursor-pointer items-start gap-3 text-sm text-[var(--text-secondary)]">
          <input
            type="checkbox"
            required
            checked={accept}
            onChange={(e) => setAccept(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-red-600"
          />
          <span>
            {it
              ? "Accetto che Italanka conservi i miei dati per gestire il mio account e i miei ordini."
              : "I agree that Italanka may store my details to manage my account and orders."}
          </span>
        </label>

        {error && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 py-3.5 text-sm font-bold uppercase tracking-wider text-white transition hover:bg-red-700 disabled:opacity-70"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          <span>{loading ? (it ? "Creazione…" : "Creating account…") : it ? "Crea account" : "Create account"}</span>
          {!loading && <ArrowRight className="h-4 w-4" />}
        </button>
      </form>
    </AuthShell>
  );
}
