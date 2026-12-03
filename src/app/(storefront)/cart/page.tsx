import React from "react";
import { readDbCached as readDb } from "@/lib/db";
import { CartPageClient } from "@/components/cart/CartPageClient";

// Cached and refreshed in the background (and right after any admin change), so pages open fast.
export const revalidate = 60;

export default async function CartPage() {
  const db = await readDb();
  return (
    <CartPageClient
      currencySymbol={db.settings.currencySymbol}
      taxPercent={db.settings.taxPercent}
    />
  );
}
