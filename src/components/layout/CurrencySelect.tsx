"use client";

import React from "react";
import { ChevronDown } from "lucide-react";
import { useApp } from "@/context/AppProviders";
import { CURRENCIES } from "@/lib/currency";
import { cn } from "@/lib/utils";

export function CurrencySelect({ className, full = false }: { className?: string; full?: boolean }) {
  const { currency, setCurrency } = useApp();
  return (
    <label
      className={cn(
        "relative inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-soft)] transition hover:border-red-300",
        className
      )}
    >
      <span className="sr-only">Currency</span>
      <select
        value={currency}
        onChange={(e) => setCurrency(e.target.value)}
        aria-label="Currency"
        className={cn(
          "cursor-pointer appearance-none bg-transparent py-1.5 pl-3 pr-7 text-[10px] font-bold uppercase tracking-widest text-[var(--text-primary)] outline-none",
          full && "py-2 text-xs"
        )}
      >
        {CURRENCIES.map((c) => (
          <option key={c.code} value={c.code}>
            {full ? `${c.code} · ${c.label}` : `${c.symbol === c.code ? "" : c.symbol + " "}${c.code}`}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 h-3 w-3 text-[var(--text-muted)]" />
    </label>
  );
}
