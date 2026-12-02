"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Trash2 } from "lucide-react";
import { InquiryStatus, OrderStatus, PaymentStatus } from "@/types";
import { CountUp } from "@/components/motion/Motion";
import { cn } from "@/lib/utils";

export const ORDER_STATUS_META: Record<OrderStatus, { label: string; cls: string; dot: string }> = {
  pending: { label: "New / Pending", cls: "bg-amber-50 text-amber-700 ring-amber-200", dot: "bg-amber-500" },
  confirmed: { label: "Confirmed", cls: "bg-sky-50 text-sky-700 ring-sky-200", dot: "bg-sky-500" },
  processing: { label: "Processing", cls: "bg-violet-50 text-violet-700 ring-violet-200", dot: "bg-violet-500" },
  dispatched: { label: "Dispatched", cls: "bg-indigo-50 text-indigo-700 ring-indigo-200", dot: "bg-indigo-500" },
  completed: { label: "Completed", cls: "bg-emerald-50 text-emerald-700 ring-emerald-200", dot: "bg-emerald-500" },
  cancelled: { label: "Cancelled", cls: "bg-zinc-100 text-zinc-500 ring-zinc-200", dot: "bg-zinc-400" },
};

export const PAYMENT_META: Record<PaymentStatus, { label: string; cls: string }> = {
  unpaid: { label: "Unpaid", cls: "bg-red-50 text-red-700 ring-red-200" },
  partial: { label: "Partly paid", cls: "bg-amber-50 text-amber-700 ring-amber-200" },
  paid: { label: "Paid", cls: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
};

export const INQUIRY_STATUS_META: Record<InquiryStatus, { label: string; cls: string; dot: string }> = {
  new: { label: "New", cls: "bg-red-50 text-red-700 ring-red-200", dot: "bg-red-600" },
  in_review: { label: "In progress", cls: "bg-amber-50 text-amber-700 ring-amber-200", dot: "bg-amber-500" },
  resolved: { label: "Resolved", cls: "bg-emerald-50 text-emerald-700 ring-emerald-200", dot: "bg-emerald-500" },
};

export function Pill({
  className,
  dot,
  children,
}: {
  className?: string;
  dot?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset",
        className
      )}
    >
      {dot && <span className={cn("h-1.5 w-1.5 rounded-full", dot)} />}
      {children}
    </span>
  );
}

export function OrderStatusPill({ status }: { status: OrderStatus }) {
  const meta = ORDER_STATUS_META[status];
  return (
    <Pill className={meta.cls} dot={meta.dot}>
      {meta.label}
    </Pill>
  );
}

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && (
          <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-red-600">{eyebrow}</p>
        )}
        <h1 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">{title}</h1>
        {description && (
          <p className="mt-1 max-w-2xl font-body text-sm text-[var(--text-secondary)]">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
  index = 0,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: React.ElementType;
  tone?: "default" | "accent";
  index?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "relative overflow-hidden rounded-2xl border p-5",
        tone === "accent"
          ? "border-red-600 bg-red-600 text-white shadow-glow"
          : "border-[var(--border-subtle)] bg-white shadow-soft"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p
          className={cn(
            "text-[11px] font-bold uppercase tracking-[0.16em]",
            tone === "accent" ? "text-red-100" : "text-[var(--text-muted)]"
          )}
        >
          {label}
        </p>
        <span
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-xl",
            tone === "accent" ? "bg-white/15" : "bg-red-50 text-red-600"
          )}
        >
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-3 text-3xl font-black tracking-tight">
        <CountUp value={value} />
      </p>
      {hint && (
        <p className={cn("mt-1 text-xs", tone === "accent" ? "text-red-100" : "text-[var(--text-secondary)]")}>
          {hint}
        </p>
      )}
    </motion.div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  body,
}: {
  icon: React.ElementType;
  title: string;
  body?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-soft)] px-6 py-16 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-red-600 shadow-soft">
        <Icon className="h-5 w-5" />
      </span>
      <p className="mt-4 font-bold">{title}</p>
      {body && <p className="mt-1 max-w-sm font-body text-sm text-[var(--text-secondary)]">{body}</p>}
    </div>
  );
}

/** Two-step delete button: first click asks, second click confirms. No browser dialogs. */
export function ConfirmDeleteButton({
  onConfirm,
  label = "Delete",
  compact = false,
}: {
  onConfirm: () => Promise<void> | void;
  label?: string;
  compact?: boolean;
}) {
  const [armed, setArmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const click = async () => {
    if (!armed) {
      setArmed(true);
      timer.current = setTimeout(() => setArmed(false), 3500);
      return;
    }
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
      setArmed(false);
    }
  };

  return (
    <button
      type="button"
      onClick={click}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-xl border text-xs font-semibold transition",
        compact ? "p-2" : "px-3 py-2",
        armed
          ? "border-red-600 bg-red-600 text-white"
          : "border-[var(--border-subtle)] bg-white text-[var(--text-secondary)] hover:border-red-300 hover:text-red-600"
      )}
    >
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
      <AnimatePresence initial={false}>
        {(armed || !compact) && (
          <motion.span
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: "auto" }}
            exit={{ opacity: 0, width: 0 }}
            className="overflow-hidden whitespace-nowrap"
          >
            {armed ? "Click again to confirm" : label}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}

export function SkeletonRows({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton h-16 rounded-2xl" />
      ))}
    </div>
  );
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} h ago`;
  const days = Math.round(hrs / 24);
  if (days < 30) return `${days} d ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const csv = rows
    .map((r) => r.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
