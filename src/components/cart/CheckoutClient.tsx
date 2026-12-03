"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, FileText, Printer, ShieldCheck } from "lucide-react";
import { Order, Promotion } from "@/types";
import { useApp } from "@/context/AppProviders";
import { formatCurrency } from "@/lib/currency";

interface CheckoutClientProps {
  currencySymbol: string;
  taxPercent: number;
  promotions: Promotion[];
}

export function CheckoutClient({
  currencySymbol,
  taxPercent,
  promotions,
}: CheckoutClientProps) {
  const { cart, cartTotalBoxes, cartSubtotal, clearCart, notify, money, currency, customer } = useApp();

  const [orderType, setOrderType] = useState<"purchase_order" | "quote_request">(
    "purchase_order"
  );
  const [promoInput, setPromoInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  const [form, setForm] = useState({
    companyName: "",
    contactName: "",
    email: "",
    phone: "",
    vatNumber: "",
    shippingAddress: "",
    city: "",
    country: "Sri Lanka",
    notes: "",
  });

  // Fill in the form from the signed-in trade account (only empty fields).
  useEffect(() => {
    if (!customer) return;
    setForm((f) => ({
      ...f,
      companyName: f.companyName || customer.company,
      contactName: f.contactName || customer.name,
      email: f.email || customer.email,
      phone: f.phone || customer.phone,
      vatNumber: f.vatNumber || customer.vatNumber,
      country: customer.country || f.country,
    }));
  }, [customer]);

  const activePromo = useMemo(() => {
    const code = promoInput.trim().toUpperCase();
    if (code) {
      const found = promotions.find((p) => p.code === code && cartTotalBoxes >= p.minBoxes);
      if (found) return found;
    }
    if (cartTotalBoxes >= 10) {
      return promotions.find((p) => p.code === "PROBULK15") || null;
    }
    return null;
  }, [promoInput, promotions, cartTotalBoxes]);

  const discountAmount = activePromo
    ? Number(((cartSubtotal * activePromo.discountPercent) / 100).toFixed(2))
    : 0;
  const taxable = Math.max(0, cartSubtotal - discountAmount);
  const taxAmount = Number(((taxable * taxPercent) / 100).toFixed(2));
  const finalTotal = Number((taxable + taxAmount).toFixed(2));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          orderType,
          promoCode: activePromo?.code || promoInput.trim().toUpperCase(),
          items: cart,
        }),
      });

      if (res.ok) {
        const order = (await res.json()) as Order;
        setCompletedOrder(order);
        clearCart();
        notify("B2B Order Registered", `Reference ${order.orderNumber}`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (completedOrder) {
    return (
      <div className="industrial-grid min-h-screen py-20">
        <div className="mx-auto max-w-3xl px-6">
          <div className="surface-card rounded-[40px] p-8 sm:p-12">
            <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-emerald-500">
              <CheckCircle2 className="h-4 w-4" />
              <span>ERP ORDER REGISTERED</span>
            </div>

            <h1 className="mt-4 text-3xl font-black uppercase tracking-tight sm:text-4xl">
              {completedOrder.orderType === "quote_request"
                ? "Proforma Quote Logged"
                : "Purchase Order Confirmed"}
            </h1>
            <p className="mt-2 font-mono text-sm text-red-500">
              Reference ID: {completedOrder.orderNumber}
            </p>

            <div className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-5 text-xs space-y-2">
              <p>
                <span className="font-bold uppercase">Company:</span>{" "}
                {completedOrder.companyName} ({completedOrder.vatNumber || "Standard B2B"})
              </p>
              <p>
                <span className="font-bold uppercase">Delivery Destination:</span>{" "}
                {completedOrder.shippingAddress}, {completedOrder.city}, {completedOrder.country}
              </p>
              <p>
                <span className="font-bold uppercase">Total Payable:</span>{" "}
                <span className="font-mono font-black text-red-500">
                  {money(completedOrder.totalAmount)}
                </span>
              </p>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] px-6 py-3 text-xs font-black uppercase tracking-wider hover:border-red-600"
              >
                <Printer className="h-4 w-4" />
                <span>Print Order Sheet</span>
              </button>
              <Link
                href="/admin/orders"
                className="inline-flex items-center gap-2 rounded-full border border-red-600/40 bg-red-600/10 px-6 py-3 text-xs font-black uppercase tracking-wider text-red-500 hover:bg-red-600 hover:text-white"
              >
                <FileText className="h-4 w-4" />
                <span>Inspect in Admin ERP</span>
              </Link>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-full bg-red-600 px-6 py-3 text-xs font-black uppercase tracking-wider text-white"
              >
                <span>Continue Browsing</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="industrial-grid min-h-screen py-16">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <p className="text-xs font-black uppercase tracking-[0.38em] text-red-600">
          B2B DISPATCH & PROFORMA PORTAL
        </p>
        <h1 className="metallized-heading mt-2 text-3xl font-black uppercase tracking-tight sm:text-5xl">
          Finalize Trade Order
        </h1>

        <form onSubmit={handleSubmit} className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            {/* Order Mode Selector */}
            <div className="surface-card rounded-[32px] p-6">
              <p className="text-xs font-black uppercase tracking-widest text-[var(--text-secondary)]">
                Submission Mode
              </p>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setOrderType("purchase_order")}
                  className={`rounded-2xl border p-4 text-left transition ${
                    orderType === "purchase_order"
                      ? "border-red-600 bg-red-600/10"
                      : "border-[var(--border-subtle)]"
                  }`}
                >
                  <p className="text-xs font-black uppercase">Direct Purchase Order</p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    Allocates warehouse stock boxes immediately for 24h dispatch.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setOrderType("quote_request")}
                  className={`rounded-2xl border p-4 text-left transition ${
                    orderType === "quote_request"
                      ? "border-red-600 bg-red-600/10"
                      : "border-[var(--border-subtle)]"
                  }`}
                >
                  <p className="text-xs font-black uppercase">Official Proforma Quote</p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    Generates formal quotation for corporate procurement sign-off.
                  </p>
                </button>
              </div>
            </div>

            {/* Company & Shipping Details */}
            <div className="surface-card rounded-[32px] p-8 space-y-4">
              <h2 className="text-lg font-black uppercase tracking-wider">
                Corporate & Receiving Dock Information
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-black uppercase tracking-wider">
                    Company Name
                  </label>
                  <input
                    required
                    type="text"
                    value={form.companyName}
                    onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                    className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm focus:border-red-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-black uppercase tracking-wider">
                    VAT / Business Reg. No.
                  </label>
                  <input
                    type="text"
                    value={form.vatNumber}
                    onChange={(e) => setForm({ ...form, vatNumber: e.target.value })}
                    placeholder="Optional Tax ID"
                    className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm focus:border-red-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[11px] font-black uppercase tracking-wider">
                    Buyer Contact Name
                  </label>
                  <input
                    required
                    type="text"
                    value={form.contactName}
                    onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                    className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm focus:border-red-600 focus:outline-none"
                  />
                </div>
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
                  Warehouse / Factory Delivery Street Address
                </label>
                <input
                  required
                  type="text"
                  value={form.shippingAddress}
                  onChange={(e) => setForm({ ...form, shippingAddress: e.target.value })}
                  className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm focus:border-red-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-black uppercase tracking-wider">
                    City / Industrial Zone
                  </label>
                  <input
                    required
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm focus:border-red-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-black uppercase tracking-wider">
                    Country
                  </label>
                  <input
                    required
                    type="text"
                    value={form.country}
                    onChange={(e) => setForm({ ...form, country: e.target.value })}
                    className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm focus:border-red-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-black uppercase tracking-wider">
                  PO Reference / Delivery Instructions
                </label>
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Internal PO number, unloading hours, or custom belt splice notes..."
                  className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm focus:border-red-600 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Right Order Breakdown */}
          <div className="lg:col-span-5">
            <div className="surface-card sticky top-28 rounded-[32px] p-8 space-y-5">
              <h2 className="text-lg font-black uppercase tracking-wider">
                SKU Allocation ({cartTotalBoxes} Boxes)
              </h2>

              <div className="max-h-60 space-y-3 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div
                    key={item.skuId}
                    className="flex items-center justify-between text-xs border-b border-[var(--border-subtle)] pb-2.5"
                  >
                    <div>
                      <p className="font-bold">{item.skuCode}</p>
                      <p className="text-[var(--text-secondary)]">
                        {item.boxesOrdered} box x {item.boxQty} pcs ({item.grit})
                      </p>
                    </div>
                    <span className="font-mono font-bold">
                      {money(item.lineTotal)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Promo Code Input */}
              <div>
                <label className="mb-1 block text-[10px] font-black uppercase tracking-widest text-[var(--text-secondary)]">
                  Trade Promo Code (e.g. PROBULK15, CERAMIC20)
                </label>
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="ENTER CODE"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 font-mono text-xs uppercase focus:border-red-600 focus:outline-none"
                />
              </div>

              <div className="space-y-2 border-y border-[var(--border-subtle)] py-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-[var(--text-secondary)]">Subtotal</span>
                  <span className="font-mono font-bold">
                    {money(cartSubtotal)}
                  </span>
                </div>
                {activePromo && (
                  <div className="flex justify-between text-emerald-500">
                    <span>
                      Promo {activePromo.code} (-{activePromo.discountPercent}%)
                    </span>
                    <span className="font-mono font-bold">
                      -{money(discountAmount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[var(--text-secondary)]">VAT ({taxPercent}%)</span>
                  <span className="font-mono font-bold">
                    {money(taxAmount)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-widest">Total</span>
                <span className="font-mono text-2xl font-black text-red-500">
                  {money(finalTotal)}
                </span>
              </div>
              {currency !== "EUR" && (
                <p className="text-[11px] text-[var(--text-muted)]">
                  Prices shown in {currency} are approximate. Orders are invoiced in EUR ({formatCurrency(finalTotal, "EUR")}).
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || cart.length === 0}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-red-600 py-4 text-xs font-black uppercase tracking-[0.2em] text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>
                  {submitting
                    ? "Submitting to ERP..."
                    : orderType === "quote_request"
                    ? "Submit Official Quote Request"
                    : "Confirm B2B Purchase Order"}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
