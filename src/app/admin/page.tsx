import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  DollarSign,
  Inbox,
  Layers,
  Package,
  ShoppingBag,
} from "lucide-react";
import { readDb } from "@/lib/db";
import { formatMoney } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const db = await readDb();
  const sym = db.settings.currencySymbol;

  const totalRevenue = db.orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const totalSkus = db.products.reduce((sum, p) => sum + p.skus.length, 0);
  const totalBoxesInStock = db.products.reduce(
    (sum, p) => sum + p.skus.reduce((s, k) => s + k.stockBoxes, 0),
    0
  );
  const unreadInquiries = db.inquiries.filter((i) => i.status === "new").length;

  const lowStockSkus = db.products.flatMap((p) =>
    p.skus
      .filter((s) => s.stockBoxes <= 30)
      .map((s) => ({
        productId: p.id,
        productName: p.name.en,
        skuCode: s.code,
        grit: s.grit,
        dimensions: s.dimensions,
        stockBoxes: s.stockBoxes,
      }))
  );

  // Stock value per division for clean bar visualization
  const divisionMetrics = db.categories.map((cat) => {
    const prods = db.products.filter((p) => p.categoryId === cat.id);
    const boxes = prods.reduce(
      (sum, p) => sum + p.skus.reduce((s, k) => s + k.stockBoxes, 0),
      0
    );
    return {
      name: cat.name.en,
      productsCount: prods.length,
      boxes,
    };
  });
  const maxBoxes = Math.max(1, ...divisionMetrics.map((d) => d.boxes));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="metallized-heading text-3xl font-black uppercase tracking-tight sm:text-4xl">
          Executive ERP Overview
        </h1>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Live operational snapshot across catalog SKUs, B2B orders, warehouse box inventory, and incoming engineering inquiries.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <div className="surface-card rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-widest text-[var(--text-secondary)]">
              Order Pipeline Value
            </span>
            <DollarSign className="h-5 w-5 text-red-500" />
          </div>
          <p className="mt-4 font-mono text-3xl font-black">
            {formatMoney(totalRevenue, sym)}
          </p>
          <p className="mt-1 text-xs text-emerald-500 font-bold">
            {db.orders.length} Registered B2B Orders
          </p>
        </div>

        <div className="surface-card rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-widest text-[var(--text-secondary)]">
              Catalog & Active SKUs
            </span>
            <Package className="h-5 w-5 text-red-500" />
          </div>
          <p className="mt-4 font-mono text-3xl font-black">
            {db.products.length} / {totalSkus}
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Product Series / Distinct SKU Codes
          </p>
        </div>

        <div className="surface-card rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-widest text-[var(--text-secondary)]">
              Warehouse Box Stock
            </span>
            <Layers className="h-5 w-5 text-red-500" />
          </div>
          <p className="mt-4 font-mono text-3xl font-black">
            {totalBoxesInStock.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Sealed Industrial Boxes Available
          </p>
        </div>

        <div className="surface-card rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-widest text-[var(--text-secondary)]">
              Pending Inquiries
            </span>
            <Inbox className="h-5 w-5 text-red-500" />
          </div>
          <p className="mt-4 font-mono text-3xl font-black">{unreadInquiries}</p>
          <Link
            href="/admin/inquiries"
            className="mt-1 inline-block text-xs font-bold text-red-500 hover:underline"
          >
            {db.inquiries.length} Total in Inbox
          </Link>
        </div>
      </div>

      {/* Division Inventory Bar Chart + Low Stock Alerts */}
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
        <div className="xl:col-span-7 surface-card rounded-[32px] p-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black uppercase tracking-wider">
                Inventory Allocation by Division
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Total stocked boxes per industrial product division
              </p>
            </div>
            <Link
              href="/admin/categories"
              className="text-xs font-bold uppercase tracking-wider text-red-500 hover:underline"
            >
              Manage Divisions
            </Link>
          </div>

          <div className="mt-6 space-y-4">
            {divisionMetrics.map((div) => {
              const widthPct = Math.max(4, Math.round((div.boxes / maxBoxes) * 100));
              return (
                <div key={div.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold">{div.name}</span>
                    <span className="font-mono text-[var(--text-secondary)]">
                      {div.boxes} boxes ({div.productsCount} series)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-500/15">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-red-700 to-red-500"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Low Stock Alert Panel */}
        <div className="xl:col-span-5 surface-card rounded-[32px] p-7">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              <h2 className="text-lg font-black uppercase tracking-wider">
                Replenishment Watch
              </h2>
            </div>
            <span className="rounded-full bg-amber-500/15 px-3 py-1 font-mono text-xs font-bold text-amber-500">
              {lowStockSkus.length} SKUs
            </span>
          </div>

          <div className="mt-5 space-y-3 max-h-80 overflow-y-auto pr-1">
            {lowStockSkus.slice(0, 6).map((item) => (
              <div
                key={item.skuCode}
                className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 p-3.5 text-xs"
              >
                <div>
                  <p className="font-mono font-black text-red-500">{item.skuCode}</p>
                  <p className="line-clamp-1 font-semibold">{item.productName}</p>
                  <p className="text-[var(--text-secondary)]">
                    {item.grit} — {item.dimensions}
                  </p>
                </div>
                <div className="text-right">
                  <span className="font-mono font-black text-amber-500">
                    {item.stockBoxes} box
                  </span>
                  <Link
                    href={`/admin/products/${item.productId}`}
                    className="mt-1 block text-[10px] font-bold uppercase text-red-500 hover:underline"
                  >
                    Restock
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent B2B Orders Table */}
      <div className="surface-card overflow-hidden rounded-[32px]">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-7 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-red-500" />
            <h2 className="text-lg font-black uppercase tracking-wider">
              Recent B2B Purchase Orders & Quotes
            </h2>
          </div>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-red-500 hover:underline"
          >
            <span>Open Full Order Queue</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 font-mono text-[11px] uppercase text-[var(--text-secondary)]">
              <tr>
                <th className="px-6 py-3.5">Order Ref</th>
                <th className="px-6 py-3.5">Type</th>
                <th className="px-6 py-3.5">Client Company</th>
                <th className="px-6 py-3.5">Total</th>
                <th className="px-6 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {db.orders.slice(0, 5).map((ord) => (
                <tr key={ord.id}>
                  <td className="px-6 py-4 font-mono text-xs font-black text-red-500">
                    {ord.orderNumber}
                  </td>
                  <td className="px-6 py-4 text-xs uppercase font-bold">
                    {ord.orderType === "quote_request" ? "Proforma Quote" : "Purchase Order"}
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-bold text-xs">{ord.companyName}</p>
                    <p className="text-[11px] text-[var(--text-secondary)]">{ord.city}</p>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs font-black">
                    {formatMoney(ord.totalAmount, sym)}
                  </td>
                  <td className="px-6 py-4">
                    <span className="rounded-full border border-[var(--border-subtle)] px-3 py-1 font-mono text-[10px] font-black uppercase">
                      {ord.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
