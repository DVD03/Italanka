"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, Loader2, LogOut, Mail, MapPin, Package, Phone, ReceiptText, ShoppingBag } from "lucide-react";
import { useApp } from "@/context/AppProviders";

interface OrderRow {
  id: string;
  orderNumber: string;
  orderType: "purchase_order" | "quote_request";
  status: string;
  totalAmount: number;
  createdAt: string;
  itemCount: number;
  trackingNumber: string;
}

const STATUS_STYLE: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-sky-100 text-sky-800",
  processing: "bg-sky-100 text-sky-800",
  dispatched: "bg-violet-100 text-violet-800",
  completed: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-neutral-200 text-neutral-700",
};

export function AccountClient() {
  const router = useRouter();
  const { customer, signOutCustomer, money, locale, notify } = useApp();
  const it = locale === "it";
  const [orders, setOrders] = useState<OrderRow[] | null>(null);
  const signingOut = useRef(false);

  useEffect(() => {
    if (customer === null && !signingOut.current) router.replace("/auth/signin?next=/account");
    if (!customer) return;
    fetch("/api/account/orders", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { orders: [] }))
      .then((d: { orders: OrderRow[] }) => setOrders(d.orders))
      .catch(() => setOrders([]));
  }, [customer, router]);

  if (!customer) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-red-600" />
      </div>
    );
  }

  async function onSignOut() {
    signingOut.current = true;
    await signOutCustomer();
    notify(it ? "Disconnesso" : "Signed out");
    router.replace("/");
  }

  const details = [
    { icon: Building2, label: it ? "Azienda" : "Company", value: customer.company + (customer.vatNumber ? ` · ${customer.vatNumber}` : "") },
    { icon: Mail, label: "Email", value: customer.email },
    { icon: Phone, label: it ? "Telefono" : "Phone", value: customer.phone || "—" },
    { icon: MapPin, label: it ? "Paese" : "Country", value: customer.country || "—" },
  ];

  return (
    <div className="bg-[var(--bg-canvas)] px-4 py-10 sm:px-6 lg:py-16">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-red-600">{it ? "Il mio account" : "My account"}</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              {it ? "Ciao" : "Hello"}, {customer.name.split(" ")[0]}
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {it ? "Cliente dal" : "Customer since"} {new Date(customer.createdAt).toLocaleDateString(it ? "it-IT" : "en-GB")}
            </p>
          </div>
          <div className="flex gap-2.5">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-red-700"
            >
              <ShoppingBag className="h-4 w-4" />
              {it ? "Ordina prodotti" : "Shop products"}
            </Link>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-5 py-3 text-xs font-bold uppercase tracking-wider transition hover:border-red-300 hover:text-red-600"
            >
              <LogOut className="h-4 w-4" />
              {it ? "Esci" : "Sign out"}
            </button>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[320px_1fr]">
          <section className="h-fit rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6">
            <h2 className="text-sm font-bold uppercase tracking-wider">{it ? "Dati aziendali" : "Company details"}</h2>
            <dl className="mt-5 space-y-4">
              {details.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex gap-3">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <div className="min-w-0">
                    <dt className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">{label}</dt>
                    <dd className="break-words text-sm">{value}</dd>
                  </div>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-xs text-[var(--text-muted)]">
              {it ? "Per modificare i dati, " : "To change these details, "}
              <Link href="/contact" className="font-semibold text-red-600 hover:underline">
                {it ? "contattaci" : "contact us"}
              </Link>
              .
            </p>
          </section>

          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6">
            <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider">
              <ReceiptText className="h-4 w-4 text-red-600" />
              {it ? "I miei ordini e preventivi" : "My orders & quotes"}
            </h2>
            {orders === null ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-5 w-5 animate-spin text-red-600" />
              </div>
            ) : orders.length === 0 ? (
              <div className="py-12 text-center">
                <Package className="mx-auto h-10 w-10 text-[var(--text-muted)]" />
                <p className="mt-3 text-sm text-[var(--text-secondary)]">
                  {it ? "Nessun ordine ancora." : "No orders yet."}
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  {it
                    ? "Gli ordini fatti con questa email appariranno qui."
                    : "Orders placed with this email will show here."}
                </p>
              </div>
            ) : (
              <ul className="mt-5 divide-y divide-[var(--border-subtle)]">
                {orders.map((o) => (
                  <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                    <div>
                      <p className="font-mono text-sm font-bold">{o.orderNumber}</p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {new Date(o.createdAt).toLocaleDateString(it ? "it-IT" : "en-GB")} ·{" "}
                        {o.orderType === "quote_request" ? (it ? "Preventivo" : "Quote") : it ? "Ordine" : "Order"} · {o.itemCount}{" "}
                        {it ? "articoli" : "items"}
                        {o.trackingNumber ? ` · ${it ? "Tracking" : "Tracking"} ${o.trackingNumber}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                          STATUS_STYLE[o.status] ?? "bg-neutral-100 text-neutral-700"
                        }`}
                      >
                        {o.status.replace(/_/g, " ")}
                      </span>
                      <span className="font-mono text-sm font-bold">{money(o.totalAmount)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
