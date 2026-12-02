"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Minus, Package, Plus, Trash2 } from "lucide-react";
import { useApp } from "@/context/AppProviders";
import { formatMoney } from "@/lib/utils";

export function CartPageClient({
  currencySymbol,
  taxPercent,
}: {
  currencySymbol: string;
  taxPercent: number;
}) {
  const { cart, updateCartBoxes, removeFromCart, clearCart, cartTotalBoxes, cartSubtotal } =
    useApp();

  const autoDiscount = cartTotalBoxes >= 10 ? Number((cartSubtotal * 0.15).toFixed(2)) : 0;
  const taxable = Math.max(0, cartSubtotal - autoDiscount);
  const estTax = Number(((taxable * taxPercent) / 100).toFixed(2));
  const estTotal = Number((taxable + estTax).toFixed(2));

  return (
    <div className="industrial-grid min-h-screen py-16">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.38em] text-red-600">
              B2B PROCUREMENT SUMMARY
            </p>
            <h1 className="metallized-heading mt-2 text-3xl font-black uppercase tracking-tight sm:text-5xl">
              Order Cart ({cartTotalBoxes} Boxes)
            </h1>
          </div>
          {cart.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="rounded-full border border-[var(--border-subtle)] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] hover:border-red-600 hover:text-red-500"
            >
              Clear All Items
            </button>
          )}
        </div>

        {cart.length === 0 ? (
          <div className="surface-card mt-12 rounded-[36px] p-16 text-center">
            <Package className="mx-auto h-14 w-14 text-zinc-500" />
            <h2 className="mt-4 text-xl font-black uppercase">Your B2B Cart Is Empty</h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Add industrial SKU boxes from any product specification table to build your purchase order or proforma quote.
            </p>
            <Link
              href="/products"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-red-600 px-7 py-3.5 text-xs font-black uppercase tracking-widest text-white"
            >
              <span>Browse Technical Catalog</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="surface-card overflow-hidden rounded-[32px]">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 font-mono text-[11px] uppercase text-[var(--text-secondary)]">
                      <tr>
                        <th className="px-6 py-4">SKU & Product</th>
                        <th className="px-6 py-4">Box Price</th>
                        <th className="px-6 py-4">Boxes</th>
                        <th className="px-6 py-4">Line Total</th>
                        <th className="px-6 py-4 text-right">Remove</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {cart.map((item) => {
                        const singleBoxPrice = item.unitPrice * item.boxQty;
                        return (
                          <tr key={item.skuId}>
                            <td className="px-6 py-4">
                              <Link
                                href={`/products/${item.productSlug}`}
                                className="font-bold hover:text-red-500"
                              >
                                {item.productName}
                              </Link>
                              <p className="mt-1 font-mono text-xs font-bold text-red-500">
                                {item.skuCode} — {item.grit} ({item.dimensions})
                              </p>
                              <p className="text-xs text-[var(--text-secondary)]">
                                {item.boxQty} pcs per box ({formatMoney(item.unitPrice, currencySymbol)}/pc)
                              </p>
                            </td>
                            <td className="px-6 py-4 font-mono text-xs font-semibold">
                              {formatMoney(singleBoxPrice, currencySymbol)}
                            </td>
                            <td className="px-6 py-4">
                              <div className="inline-flex items-center rounded-full border border-[var(--border-subtle)]">
                                <button
                                  type="button"
                                  onClick={() => updateCartBoxes(item.skuId, item.boxesOrdered - 1)}
                                  className="px-2.5 py-1.5 hover:text-red-500"
                                >
                                  <Minus className="h-3.5 w-3.5" />
                                </button>
                                <span className="px-3 font-mono text-xs font-bold">
                                  {item.boxesOrdered}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateCartBoxes(item.skuId, item.boxesOrdered + 1)}
                                  className="px-2.5 py-1.5 hover:text-red-500"
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                            <td className="px-6 py-4 font-mono text-sm font-black">
                              {formatMoney(item.lineTotal, currencySymbol)}
                            </td>
                            <td className="px-6 py-4 text-right">
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.skuId)}
                                className="text-zinc-400 hover:text-red-500"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4">
              <div className="surface-card rounded-[32px] p-8 space-y-5">
                <h2 className="text-lg font-black uppercase tracking-wider">
                  Estimate Summary
                </h2>

                <div className="space-y-3 border-y border-[var(--border-subtle)] py-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[var(--text-secondary)]">Subtotal</span>
                    <span className="font-mono font-bold">
                      {formatMoney(cartSubtotal, currencySymbol)}
                    </span>
                  </div>
                  {autoDiscount > 0 && (
                    <div className="flex justify-between text-emerald-500">
                      <span>15% Bulk Tier (10+ Boxes)</span>
                      <span className="font-mono font-bold">
                        -{formatMoney(autoDiscount, currencySymbol)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-[var(--text-secondary)]">
                      VAT / Tax ({taxPercent}%)
                    </span>
                    <span className="font-mono font-bold">
                      {formatMoney(estTax, currencySymbol)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-widest">
                    Estimated Total
                  </span>
                  <span className="font-mono text-2xl font-black text-red-500">
                    {formatMoney(estTotal, currencySymbol)}
                  </span>
                </div>

                <Link
                  href="/checkout"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-red-600 py-4 text-xs font-black uppercase tracking-widest text-white hover:bg-red-700"
                >
                  <span>Proceed to Checkout / Quote</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
