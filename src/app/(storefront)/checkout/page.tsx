import React from "react";
import { readDbCached as readDb } from "@/lib/db";
import { CheckoutClient } from "@/components/cart/CheckoutClient";

// Cached and refreshed in the background (and right after any admin change), so pages open fast.
export const revalidate = 60;

export default async function CheckoutPage() {
  const db = await readDb();
  return (
    <CheckoutClient
      currencySymbol={db.settings.currencySymbol}
      taxPercent={db.settings.taxPercent}
      promotions={db.promotions.filter((p) => p.active)}
    />
  );
}
