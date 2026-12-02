"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Ban,
  Building2,
  Check,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Printer,
  Save,
  Truck,
} from "lucide-react";
import { Order, OrderStatus, PaymentStatus, SiteSettings } from "@/types";
import { useApp } from "@/context/AppProviders";
import {
  ConfirmDeleteButton,
  ORDER_STATUS_META,
  OrderStatusPill,
  PAYMENT_META,
  Pill,
  SkeletonRows,
  formatDateTime,
} from "@/components/admin/AdminUI";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { cn, formatMoney } from "@/lib/utils";

const FLOW: OrderStatus[] = ["pending", "confirmed", "processing", "dispatched", "completed"];

const NEXT_ACTION: Partial<Record<OrderStatus, { to: OrderStatus; label: string; icon: React.ElementType }>> = {
  pending: { to: "confirmed", label: "Confirm order", icon: Check },
  confirmed: { to: "processing", label: "Start processing", icon: Loader2 },
  processing: { to: "dispatched", label: "Mark as dispatched", icon: Truck },
  dispatched: { to: "completed", label: "Mark as completed", icon: CheckCircle2 },
};

export default function AdminOrderDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { notify } = useApp();
  const [order, setOrder] = useState<Order | null>(null);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notes, setNotes] = useState("");
  const [tracking, setTracking] = useState("");
  const [statusNote, setStatusNote] = useState("");

  const load = async () => {
    const [oRes, sRes] = await Promise.all([
      fetch(`/api/orders/${params.id}`, { cache: "no-store" }),
      fetch("/api/settings", { cache: "no-store" }),
    ]);
    if (!oRes.ok) {
      setNotFound(true);
      return;
    }
    const o = (await oRes.json()) as Order;
    setOrder(o);
    setNotes(o.adminNotes ?? "");
    setTracking(o.trackingNumber ?? "");
    if (sRes.ok) setSettings(await sRes.json());
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  const patch = async (body: Record<string, unknown>, message: string) => {
    if (!order) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        const updated = (await res.json()) as Order;
        setOrder(updated);
        notify(message, updated.orderNumber);
      } else {
        notify("Could not save", "Please try again");
      }
    } finally {
      setBusy(false);
    }
  };

  const changeStatus = (to: OrderStatus) => {
    const body: Record<string, unknown> = { status: to, statusNote };
    if (to === "dispatched" && tracking) body.trackingNumber = tracking;
    patch(body, `Status: ${ORDER_STATUS_META[to].label}`);
    setStatusNote("");
  };

  const deleteOrder = async () => {
    if (!order) return;
    const res = await fetch(`/api/orders/${order.id}`, { method: "DELETE" });
    if (res.ok) {
      notify("Order deleted", order.orderNumber);
      router.push("/admin/orders");
    }
  };

  if (notFound) {
    return (
      <div className="mx-auto max-w-lg py-20 text-center">
        <p className="text-xl font-black">Order not found</p>
        <Link href="/admin/orders" className="mt-4 inline-block text-sm font-semibold text-red-600">
          Back to orders
        </Link>
      </div>
    );
  }
  if (!order) return <SkeletonRows rows={6} />;

  const sym = settings?.currencySymbol ?? "$";
  const flowIdx = FLOW.indexOf(order.status);
  const next = NEXT_ACTION[order.status];
  const isQuote = order.orderType === "quote_request";
  const totalBoxes = order.items.reduce((a, it) => a + it.boxesOrdered, 0);
  const history = order.statusHistory?.length
    ? order.statusHistory
    : [{ status: "pending" as OrderStatus, at: order.createdAt }];
  const mailSubject = encodeURIComponent(`${order.orderNumber} — ${isQuote ? "Your quotation" : "Your order"} from ${settings?.companyName ?? "Italanka Abrasives"}`);
  const whatsapp = order.phone.replace(/[^0-9]/g, "");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="no-print flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] transition hover:text-red-600"
          >
            <ArrowLeft className="h-4 w-4" /> All orders
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="font-mono text-2xl font-black tracking-tight sm:text-3xl">{order.orderNumber}</h1>
            <OrderStatusPill status={order.status} />
            <Pill className="bg-[var(--bg-soft)] text-[var(--text-secondary)] ring-[var(--border-subtle)]">
              {isQuote ? "Quote request" : "Purchase order"}
            </Pill>
          </div>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Placed {formatDateTime(order.createdAt)}
            {order.updatedAt && ` · Updated ${formatDateTime(order.updatedAt)}`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-white px-4 py-2.5 text-xs font-semibold transition hover:border-red-300 hover:text-red-600"
          >
            <Printer className="h-4 w-4" />
            Print {isQuote ? "quote" : "invoice"}
          </button>
          <ConfirmDeleteButton onConfirm={deleteOrder} label="Delete order" />
        </div>
      </div>

      {/* Progress tracker */}
      <div className="no-print rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-soft sm:p-6">
        {order.status === "cancelled" ? (
          <div className="flex items-center gap-3 text-sm">
            <Ban className="h-5 w-5 text-[var(--text-muted)]" />
            <span className="font-semibold">This order was cancelled.</span>
            {order.orderType === "purchase_order" && (
              <span className="text-[var(--text-secondary)]">Its boxes were returned to stock.</span>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-5 gap-2">
            {FLOW.map((st, i) => {
              const done = i <= flowIdx;
              return (
                <div key={st} className="min-w-0">
                  <div className="relative h-1.5 overflow-hidden rounded-full bg-[var(--bg-muted)]">
                    <motion.div
                      className="absolute inset-y-0 left-0 rounded-full bg-red-600"
                      initial={{ width: 0 }}
                      animate={{ width: done ? "100%" : "0%" }}
                      transition={{ duration: 0.6, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                  <p className={cn("mt-2 truncate text-xs font-semibold", done ? "text-[var(--text-primary)]" : "text-[var(--text-muted)]")}>
                    {ORDER_STATUS_META[st].label}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-5 flex flex-col gap-3 border-t border-[var(--border-subtle)] pt-5 lg:flex-row lg:items-center">
          <input
            value={statusNote}
            onChange={(e) => setStatusNote(e.target.value)}
            placeholder="Optional note for this status change (e.g. 'Confirmed by phone')"
            className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-soft)] px-3.5 py-2.5 text-sm focus:border-red-400 focus:bg-white focus:outline-none"
          />
          {order.status === "processing" && (
            <input
              value={tracking}
              onChange={(e) => setTracking(e.target.value)}
              placeholder="Tracking / waybill no."
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-soft)] px-3.5 py-2.5 text-sm focus:border-red-400 focus:bg-white focus:outline-none lg:w-56"
            />
          )}
          <div className="flex flex-wrap gap-2">
            {next && (
              <button
                type="button"
                disabled={busy}
                onClick={() => changeStatus(next.to)}
                className="btn-shine inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-glow transition hover:bg-red-700 disabled:opacity-60"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <next.icon className="h-4 w-4" />}
                {next.label}
              </button>
            )}
            {order.status !== "cancelled" && order.status !== "completed" && (
              <button
                type="button"
                disabled={busy}
                onClick={() => changeStatus("cancelled")}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-white px-4 py-2.5 text-xs font-semibold text-[var(--text-secondary)] transition hover:border-red-300 hover:text-red-600"
              >
                <Ban className="h-4 w-4" /> Cancel order
              </button>
            )}
            {order.status === "cancelled" && (
              <button
                type="button"
                disabled={busy}
                onClick={() => changeStatus("pending")}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-white px-4 py-2.5 text-xs font-semibold transition hover:border-red-300 hover:text-red-600"
              >
                Re-open order
              </button>
            )}
            <select
              value={order.status}
              onChange={(e) => changeStatus(e.target.value as OrderStatus)}
              className="rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-2.5 text-xs font-semibold focus:outline-none"
              aria-label="Set status"
            >
              {Object.entries(ORDER_STATUS_META).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Printable document */}
        <div className="xl:col-span-2">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6 shadow-soft sm:p-8 print:border-0 print:p-0 print:shadow-none">
            <div className="flex flex-wrap items-start justify-between gap-6 border-b border-[var(--border-subtle)] pb-6">
              <div>
                <BrandLogo companyName={settings?.companyName ?? "ITALANKA ABRASIVES"} />
                <div className="mt-4 space-y-0.5 text-xs text-[var(--text-secondary)]">
                  <p className="font-semibold text-[var(--text-primary)]">{settings?.legalName}</p>
                  <p>{settings?.headquartersAddress}</p>
                  <p>VAT / REG: {settings?.vatId}</p>
                  <p>{settings?.emailSales} · {settings?.phonePrimary}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-red-600">
                  {isQuote ? "Proforma quotation" : "Order invoice"}
                </p>
                <p className="mt-1 font-mono text-xl font-black">{order.orderNumber}</p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{formatDateTime(order.createdAt)}</p>
                {order.trackingNumber && (
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">Tracking: {order.trackingNumber}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 border-b border-[var(--border-subtle)] py-6 sm:grid-cols-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--text-muted)]">Bill to</p>
                <p className="mt-2 font-bold">{order.companyName}</p>
                <p className="text-sm text-[var(--text-secondary)]">{order.contactName}</p>
                {order.vatNumber && <p className="text-sm text-[var(--text-secondary)]">VAT: {order.vatNumber}</p>}
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--text-muted)]">Ship to</p>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">{order.shippingAddress || "—"}</p>
                <p className="text-sm text-[var(--text-secondary)]">
                  {[order.city, order.country].filter(Boolean).join(", ")}
                </p>
              </div>
            </div>

            <div className="overflow-x-auto py-2">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  <tr className="border-b border-[var(--border-subtle)]">
                    <th className="py-3 pr-3">Product / SKU</th>
                    <th className="py-3 pr-3">Spec</th>
                    <th className="py-3 pr-3 text-right">Boxes</th>
                    <th className="py-3 pr-3 text-right">Unit price</th>
                    <th className="py-3 text-right">Line total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {order.items.map((it) => (
                    <tr key={it.skuId}>
                      <td className="py-3.5 pr-3">
                        <p className="font-semibold">{it.productName}</p>
                        <p className="font-mono text-xs text-red-600">{it.skuCode}</p>
                      </td>
                      <td className="py-3.5 pr-3 text-xs text-[var(--text-secondary)]">
                        {it.grit} · {it.dimensions}
                        <br />
                        {it.boxQty} pcs / box
                      </td>
                      <td className="py-3.5 pr-3 text-right font-mono">{it.boxesOrdered}</td>
                      <td className="py-3.5 pr-3 text-right font-mono">{formatMoney(it.unitPrice, sym)}</td>
                      <td className="py-3.5 text-right font-mono font-semibold">{formatMoney(it.lineTotal, sym)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end border-t border-[var(--border-subtle)] pt-5">
              <dl className="w-full max-w-xs space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[var(--text-secondary)]">Subtotal ({totalBoxes} boxes)</dt>
                  <dd className="font-mono">{formatMoney(order.subtotal, sym)}</dd>
                </div>
                {order.discountAmount > 0 && (
                  <div className="flex justify-between text-red-600">
                    <dt>Discount {order.promoCode && `(${order.promoCode})`}</dt>
                    <dd className="font-mono">−{formatMoney(order.discountAmount, sym)}</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-[var(--text-secondary)]">Tax ({settings?.taxPercent ?? ""}%)</dt>
                  <dd className="font-mono">{formatMoney(order.taxAmount, sym)}</dd>
                </div>
                <div className="flex justify-between border-t border-[var(--border-subtle)] pt-2 text-base font-black">
                  <dt>Total</dt>
                  <dd className="font-mono">{formatMoney(order.totalAmount, sym)}</dd>
                </div>
              </dl>
            </div>

            {order.notes && (
              <div className="mt-6 rounded-xl bg-[var(--bg-soft)] p-4 text-sm">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--text-muted)]">Customer note</p>
                <p className="mt-1 whitespace-pre-line text-[var(--text-secondary)]">{order.notes}</p>
              </div>
            )}
          </div>
        </div>

        {/* Side panel */}
        <div className="no-print space-y-6">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-soft">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--text-muted)]">Customer</p>
            <div className="mt-3 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <Building2 className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate font-bold">{order.companyName}</p>
                <p className="truncate text-xs text-[var(--text-secondary)]">{order.contactName}</p>
              </div>
            </div>
            <div className="mt-4 space-y-2 text-sm">
              {order.email && (
                <a href={`mailto:${order.email}?subject=${mailSubject}`} className="flex items-center gap-2.5 rounded-lg p-2 transition hover:bg-[var(--bg-soft)]">
                  <Mail className="h-4 w-4 text-red-600" />
                  <span className="truncate">{order.email}</span>
                </a>
              )}
              {order.phone && (
                <a href={`tel:${order.phone}`} className="flex items-center gap-2.5 rounded-lg p-2 transition hover:bg-[var(--bg-soft)]">
                  <Phone className="h-4 w-4 text-red-600" />
                  <span>{order.phone}</span>
                </a>
              )}
              {whatsapp.length > 6 && (
                <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" className="flex items-center gap-2.5 rounded-lg p-2 transition hover:bg-[var(--bg-soft)]">
                  <MessageCircle className="h-4 w-4 text-red-600" />
                  <span>WhatsApp</span>
                </a>
              )}
              <div className="flex items-start gap-2.5 p-2 text-[var(--text-secondary)]">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <span>{[order.shippingAddress, order.city, order.country].filter(Boolean).join(", ")}</span>
              </div>
            </div>
          </div>

          {!isQuote && (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-soft">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--text-muted)]">Payment</p>
              <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-xl bg-[var(--bg-soft)] p-1">
                {(Object.keys(PAYMENT_META) as PaymentStatus[]).map((p) => {
                  const active = (order.paymentStatus ?? "unpaid") === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      disabled={busy}
                      onClick={() => patch({ paymentStatus: p }, `Payment: ${PAYMENT_META[p].label}`)}
                      className={cn(
                        "relative rounded-lg py-2 text-xs font-semibold transition",
                        active ? "text-[var(--text-primary)]" : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      )}
                    >
                      {active && (
                        <motion.span layoutId="pay-pill" className="absolute inset-0 rounded-lg bg-white shadow-soft" />
                      )}
                      <span className="relative">{PAYMENT_META[p].label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-soft">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--text-muted)]">Internal notes</p>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              placeholder="Only your team sees these notes."
              className="mt-3 w-full resize-none rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-soft)] p-3 text-sm focus:border-red-400 focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              disabled={busy || notes === (order.adminNotes ?? "")}
              onClick={() => patch({ adminNotes: notes }, "Notes saved")}
              className="mt-2 inline-flex items-center gap-2 rounded-xl bg-[var(--ink)] px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-600 disabled:opacity-40"
            >
              <Save className="h-4 w-4" /> Save notes
            </button>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-soft">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--text-muted)]">Activity</p>
            <ol className="relative mt-4 space-y-4 border-l border-[var(--border-subtle)] pl-5">
              <AnimatePresence initial={false}>
                {[...history].reverse().map((h, i) => (
                  <motion.li
                    key={`${h.status}-${h.at}`}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="relative"
                  >
                    <span className={cn("absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full ring-4 ring-white", ORDER_STATUS_META[h.status].dot)} />
                    <p className="text-sm font-semibold">{ORDER_STATUS_META[h.status].label}</p>
                    <p className="text-xs text-[var(--text-muted)]">{formatDateTime(h.at)}</p>
                    {h.note && <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{h.note}</p>}
                  </motion.li>
                ))}
              </AnimatePresence>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
