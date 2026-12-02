import React from "react";
import { readDb } from "@/lib/db";
import { CartPageClient } from "@/components/cart/CartPageClient";

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const db = await readDb();
  return (
    <CartPageClient
      currencySymbol={db.settings.currencySymbol}
      taxPercent={db.settings.taxPercent}
    />
  );
}
