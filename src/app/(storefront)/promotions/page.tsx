import React from "react";
import { readDbCached as readDb } from "@/lib/db";
import { PromotionsClient } from "@/components/pages/PromotionsClient";

// Cached and refreshed in the background (and right after any admin change), so pages open fast.
export const revalidate = 60;

export default async function PromotionsPage() {
  const db = await readDb();
  const promotions = db.promotions.filter((p) => p.active);
  const featuredProducts = db.products.filter((p) => p.active).slice(0, 4);

  return (
    <PromotionsClient
      promotions={promotions}
      featuredProducts={featuredProducts}
      currencySymbol={db.settings.currencySymbol}
    />
  );
}
