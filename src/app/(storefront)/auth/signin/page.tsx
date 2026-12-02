"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, KeyRound, LayoutDashboard, ShieldCheck } from "lucide-react";
import { useApp } from "@/context/AppProviders";

export default function SignInPage() {
  const router = useRouter();
  const { notify } = useApp();
  const [email, setEmail] = useState("admin@italanka-abrasives.com");
  const [password, setPassword] = useState("italanka2026");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem("italanka_admin_session", "authenticated");
    } catch {
      // Ignore
    }
    notify("Session Authenticated", "Signed in to B2B & Admin ERP workspace.");
    if (email.toLowerCase().includes("admin")) {
      router.push("/admin");
    } else {
      router.push("/products");
    }
  };

  return (
    <div className="industrial-grid flex min-h-[85vh] items-center justify-center px-6 py-16">
      <div className="surface-card w-full max-w-md rounded-[36px] p-8 sm:p-10">
        <div className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.28em] text-red-500">
          <KeyRound className="h-3.5 w-3.5" />
          <span>TRADE & ADMIN PORTAL</span>
        </div>

        <h1 className="mt-4 text-3xl font-black uppercase tracking-tight">Sign In</h1>
        <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
          Access wholesale tier pricing, order history, or the Admin ERP Dashboard.
        </p>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-[11px] font-black uppercase tracking-wider">
              Corporate Email
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm focus:border-red-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-black uppercase tracking-wider">
              Access Key / Password
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm focus:border-red-600 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-full bg-red-600 py-3.5 text-xs font-black uppercase tracking-widest text-white hover:bg-red-700"
          >
            <span>Authenticate</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 p-4 text-xs">
          <div className="flex items-center gap-2 font-bold text-[var(--text-primary)]">
            <ShieldCheck className="h-4 w-4 text-red-500" />
            <span>Instant Admin ERP Demo Access</span>
          </div>
          <p className="mt-1 text-[var(--text-secondary)]">
            Pre-filled credentials open the full multi-page Admin ERP Dashboard directly.
          </p>
          <Link
            href="/admin"
            className="mt-3 inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-red-500 hover:underline"
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            <span>Open Admin Dashboard Directly</span>
          </Link>
        </div>

        <p className="mt-6 text-center text-xs text-[var(--text-secondary)]">
          Need a wholesale trade account?{" "}
          <Link href="/auth/signup" className="font-bold text-red-500 hover:underline">
            Register Trade Account
          </Link>
        </p>
      </div>
    </div>
  );
}
