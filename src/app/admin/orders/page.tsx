"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronRight,
  Clock,
  Download,
  FileText,
  PackageCheck,
  RefreshCw,
  Search,
  ShoppingBag,
  Wallet,
} from "lucide-react";
import { Order, OrderStatus } from "@/types";
import {
  AdminPageHeader,
  EmptyState,
  ORDER_STATUS_META,
  OrderStatusPill,
  PAYMENT_META,
  Pill,
  SkeletonRows,
  StatCard,
  downloadCsv,
  timeAgo,
} from "@/components/admin/AdminUI";
import { cn, formatMoney } from "@/lib/utils";

const STATUS_TABS: ("all" | OrderStatus)[] = [
  "all",
  "pending",
  "confirmed",
  "processing",
  "dispatched",
  "completed",
  "cancelled",
];

export default function AdminOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const [typeFilter, setTypeFilter] = useState<"all" | Order["orderType"]>("all");
  const [query, setQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const loadOrders = async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      if (res.ok) setOrders(await res.json());
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: orders?.length ?? 0 };
    for (const o of orders ?? []) c[o.status] = (c[o.status] ?? 0) + 1;
    return c;
  }, [orders]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (orders ?? []).filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (typeFilter !== "all" && o.orderType !== typeFilter) return false;
      if (!q) return true;
      return [o.orderNumber, o.companyName, o.contactName, o.email, o.phone, o.city, o.country]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [orders, statusFilter, typeFilter, query]);

  const stats = useMemo(() => {
    const list = orders ?? [];
    const open = list.filter((o) => !["completed", "cancelled"].includes(o.status));
    const revenue = list
      .filter((o) => o.orderType === "purchase_order" && o.status !== "cancelled")
      .reduce((a, o) => a + o.totalAmount, 0);
    const unpaid = list
      .filter((o) => o.orderType === "purchase_order" && o.status !== "cancelled" && (o.paymentStatus ?? "unpaid") !== "paid")
      .reduce((a, o) => a + o.totalAmount, 0);
    return {
      pending: list.filter((o) => o.status === "pending").length,
      open: open.length,
      quotes: list.filter((o) => o.orderType === "quote_request" && o.status === "pending").length,
      revenue,
      unpaid,
    };
  }, [orders]);

  const exportCsv = () => {
    downloadCsv(`italanka-orders-${new Date().toISOString().slice(0, 10)}.csv`, [
      ["Order", "Type", "Date", "Company", "Contact", "Email", "Phone", "City", "Country", "Status", "Payment", "Subtotal", "Discount", "Tax", "Total"],
      ...filtered.map((o) => [
        o.orderNumber,
        o.orderType === "quote_request" ? "Quote" : "Purchase order",
        o.createdAt,
        o.companyName,
        o.contactName,
        o.email,
        o.phone,
        o.city,
        o.country,
        o.status,
        o.paymentStatus ?? "unpaid",
        o.subtotal,
        o.discountAmount,
        o.taxAmount,
        o.totalAmount,
      ]),
    ]);
  };

  return (
    <div className="space-y-8">
      <AdminPageHeader
        eyebrow="Operations"
        title="Orders"
        description="Every purchase order and quote request from the website. Open an order to confirm it, update its status, record payment and print the invoice."
        actions={
          <>
            <button
              type="button"
              onClick={loadOrders}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-white px-4 py-2.5 text-xs font-semibold transition hover:border-red-300 hover:text-red-600"
            >
              <RefreshCw className={cn("h-4 w-4", refreshing && "animate-spin")} />
              Refresh
            </button>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-white px-4 py-2.5 text-xs font-semibold transition hover:border-red-300 hover:text-red-600"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard index={0} tone="accent" icon={Clock} label="New orders" value={stats.pending} hint="Waiting for your confirmation" />
        <StatCard index={1} icon={ShoppingBag} label="Open orders" value={stats.open} hint="Not completed yet" />
        <StatCard index={2} icon={FileText} label="Quote requests" value={stats.quotes} hint="Need a proforma quote" />
        <StatCard index={3} icon={Wallet} label="Order value" value={formatMoney(stats.revenue)} hint={`${formatMoney(stats.unpaid)} still unpaid`} />
      </div>

      <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white shadow-soft">
        {/* Toolbar */}
        <div className="flex flex-col gap-4 border-b border-[var(--border-subtle)] p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_TABS.map((st) => {
              const active = statusFilter === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={cn(
                    "relative rounded-lg px-3 py-2 text-xs font-semibold transition",
                    active ? "text-white" : "text-[var(--text-secondary)] hover:bg-[var(--bg-soft)]"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="order-tab"
                      className="absolute inset-0 rounded-lg bg-[var(--ink)]"
                      transition={{ type: "spring", stiffness: 420, damping: 36 }}
                    />
                  )}
                  <span className="relative">
                    {st === "all" ? "All" : ORDER_STATUS_META[st].label}
                    <span className={cn("ml-1.5 tabular-nums", active ? "text-white/70" : "text-[var(--text-muted)]")}>
                      {counts[st] ?? 0}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex flex-1 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-soft)] px-3.5 py-2.5 transition focus-within:border-red-400 focus-within:bg-white">
              <Search className="h-4 w-4 text-[var(--text-muted)]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search order number, company, contact, email or city…"
                className="w-full bg-transparent text-sm focus:outline-none"
              />
            </div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as typeof typeFilter)}
              className="rounded-xl border border-[var(--border-subtle)] bg-white px-3.5 py-2.5 text-sm font-medium focus:border-red-400 focus:outline-none"
            >
              <option value="all">All types</option>
              <option value="purchase_order">Purchase orders</option>
              <option value="quote_request">Quote requests</option>
            </select>
          </div>
        </div>

        {/* Table */}
        {orders === null ? (
          <div className="p-5">
            <SkeletonRows />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={PackageCheck}
              title="No orders here"
              body="Orders placed on the website appear here automatically."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-[var(--bg-soft)] text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                <tr>
                  <th className="px-5 py-3">Order</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Items</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Payment</th>
                  <th className="px-5 py-3 text-right">Total</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                <AnimatePresence initial={false}>
                  {filtered.map((o, i) => {
                    const pay = PAYMENT_META[o.paymentStatus ?? "unpaid"];
                    return (
                      <motion.tr
                        key={o.id}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ delay: Math.min(i, 10) * 0.03 }}
                        className="group cursor-pointer transition-colors hover:bg-red-50/40"
                        onClick={() => router.push(`/admin/orders/${o.id}`)}
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            {o.status === "pending" && (
                              <span className="relative flex h-2 w-2">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-60" />
                                <span className="relative inline-flex h-2 w-2 rounded-full bg-red-600" />
                              </span>
                            )}
                            <span className="font-mono text-[13px] font-bold">{o.orderNumber}</span>
                          </div>
                          <div className="mt-1 flex items-center gap-2 text-xs text-[var(--text-muted)]">
                            <span>{o.orderType === "quote_request" ? "Quote request" : "Purchase order"}</span>
                            <span>·</span>
                            <span>{timeAgo(o.createdAt)}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-semibold">{o.companyName}</p>
                          <p className="text-xs text-[var(--text-muted)]">
                            {o.contactName || o.email} · {o.city || o.country}
                          </p>
                        </td>
                        <td className="px-5 py-4 text-xs text-[var(--text-secondary)]">
                          {o.items.length} SKU · {o.items.reduce((a, it) => a + it.boxesOrdered, 0)} boxes
                        </td>
                        <td className="px-5 py-4">
                          <OrderStatusPill status={o.status} />
                        </td>
                        <td className="px-5 py-4">
                          {o.orderType === "purchase_order" ? (
                            <Pill className={pay.cls}>{pay.label}</Pill>
                          ) : (
                            <span className="text-xs text-[var(--text-muted)]">—</span>
                          )}
                        </td>
                        <td className="px-5 py-4 text-right font-mono font-bold">
                          {formatMoney(o.totalAmount)}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <Link
                            href={`/admin/orders/${o.id}`}
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-600 opacity-70 transition group-hover:bg-white group-hover:opacity-100"
                          >
                            Manage
                            <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                          </Link>
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
