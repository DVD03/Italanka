"use client";

import React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Minus, Package, Plus, Trash2, X } from "lucide-react";
import { useApp } from "@/context/AppProviders";
import { formatMoney } from "@/lib/utils";

export function CartDrawer({ currencySymbol = "$" }: { currencySymbol?: string }) {
  const {
    ui,
    cart,
    isCartOpen,
    setIsCartOpen,
    updateCartBoxes,
    removeFromCart,
    cartTotalBoxes,
    cartSubtotal,
  } = useApp();

  const bulkTarget = 10;
  const boxesRemaining = Math.max(0, bulkTarget - cartTotalBoxes);
  const progressPct = Math.min(100, Math.round((cartTotalBoxes / bulkTarget) * 100));

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 z-[95] bg-black/30 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className="fixed inset-y-0 right-0 z-[100] flex w-full max-w-md flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-5">
              <div className="flex items-center gap-2.5">
                <Package className="h-5 w-5 text-red-600" />
                <h2 className="text-sm font-black uppercase tracking-[0.2em]">
                  {ui.cartTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                aria-label="Close cart drawer"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] hover:border-red-600/50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Volume Tier Progress */}
            <div className="border-b border-[var(--border-subtle)] bg-red-600/5 px-6 py-3.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[var(--text-primary)]">
                  {boxesRemaining === 0
                    ? "15% Bulk Tier Unlocked (PROBULK15)"
                    : `Add ${boxesRemaining} more box(es) for 15% Volume Tier`}
                </span>
                <span className="font-mono font-bold text-red-600">
                  {cartTotalBoxes}/{bulkTarget}
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-500/20">
                <div
                  className="h-full rounded-full bg-red-600 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Line Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <Package className="h-12 w-12 text-zinc-500/50" />
                  <p className="mt-4 text-sm text-[var(--text-secondary)]">
                    {ui.cartEmpty}
                  </p>
                  <Link
                    href="/products"
                    onClick={() => setIsCartOpen(false)}
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-red-600 px-6 py-2.5 text-xs font-black uppercase tracking-widest text-white"
                  >
                    <span>{ui.browseCatalog}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.map((item) => (
                    <div
                      key={item.skuId}
                      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            href={`/products/${item.productSlug}`}
                            onClick={() => setIsCartOpen(false)}
                            className="text-sm font-extrabold hover:text-red-600"
                          >
                            {item.productName}
                          </Link>
                          <p className="mt-1 font-mono text-xs text-red-500">
                            {item.skuCode}
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                            {item.grit} — {item.dimensions} ({item.boxQty} pcs/box)
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.skuId)}
                          aria-label="Remove SKU"
                          className="text-zinc-400 hover:text-red-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-4 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-full border border-[var(--border-subtle)]">
                          <button
                            type="button"
                            onClick={() => updateCartBoxes(item.skuId, item.boxesOrdered - 1)}
                            className="px-2.5 py-1 hover:text-red-500"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="px-2.5 font-mono text-xs font-bold">
                            {item.boxesOrdered} box
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartBoxes(item.skuId, item.boxesOrdered + 1)}
                            className="px-2.5 py-1 hover:text-red-500"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <p className="font-mono text-sm font-black">
                          {formatMoney(item.lineTotal, currencySymbol)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer Summary */}
            {cart.length > 0 && (
              <div className="border-t border-[var(--border-subtle)] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)]">
                    {ui.subtotalLabel} ({cartTotalBoxes} boxes)
                  </span>
                  <span className="font-mono text-lg font-black">
                    {formatMoney(cartSubtotal, currencySymbol)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href="/cart"
                    onClick={() => setIsCartOpen(false)}
                    className="flex items-center justify-center rounded-full border border-[var(--border-subtle)] py-3 text-xs font-black uppercase tracking-wider hover:border-red-600/50"
                  >
                    {ui.viewFullCart}
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={() => setIsCartOpen(false)}
                    className="flex items-center justify-center gap-1.5 rounded-full bg-red-600 py-3 text-xs font-black uppercase tracking-wider text-white hover:bg-red-700"
                  >
                    <span>Checkout</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
