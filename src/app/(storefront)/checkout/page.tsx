import React from "react";
import { readDb } from "@/lib/db";
import { CheckoutClient } from "@/components/cart/CheckoutClient";

export const dynamic = "force-dynamic";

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
