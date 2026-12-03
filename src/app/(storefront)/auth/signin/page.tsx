"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { useApp } from "@/context/AppProviders";
import { AuthShell, Field, authInputCls, safeNext } from "@/components/auth/AuthShell";

export default function SignInPage() {
  const router = useRouter();
  const { locale, customer, refreshCustomer, notify } = useApp();
  const it = locale === "it";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Already signed in: go straight to the account page.
  useEffect(() => {
    if (customer) router.replace(safeNext("/account"));
  }, [customer, router]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/account/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || (it ? "Accesso non riuscito." : "Sign in failed."));
        setLoading(false);
        return;
      }
      await refreshCustomer();
      notify(it ? "Bentornato" : "Welcome back", data.customer?.company);
      router.replace(safeNext("/account"));
    } catch {
      setError(it ? "Errore di rete. Riprova." : "Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <AuthShell
      eyebrow={it ? "Area clienti" : "Customer area"}
      title={it ? "Accedi" : "Sign in"}
      subtitle={it ? "Accedi al tuo account trade per ordinare più velocemente." : "Sign in to your trade account to order faster."}
      footer={
        <>
          {it ? "Non hai un account?" : "New to Italanka?"}{" "}
          <Link href="/auth/signup" className="font-bold text-red-600 hover:underline">
            {it ? "Crea un account trade" : "Create a trade account"}
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-5">
        <Field label="Email">
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            className={authInputCls}
          />
        </Field>
        <Field label="Password">
          <span className="relative block">
            <input
              type={show ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
        </Field>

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
          <span>{loading ? (it ? "Accesso…" : "Signing in…") : it ? "Accedi" : "Sign in"}</span>
          {!loading && <ArrowRight className="h-4 w-4" />}
        </button>

        <p className="text-center text-xs text-[var(--text-muted)]">
          {it ? "Password dimenticata? " : "Forgot your password? "}
          <Link href="/contact" className="font-semibold text-[var(--text-secondary)] underline-offset-2 hover:underline">
            {it ? "Contattaci" : "Contact us"}
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
