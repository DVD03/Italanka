import React from "react";
import { readDb } from "@/lib/db";
import { PromotionsClient } from "@/components/pages/PromotionsClient";

export const dynamic = "force-dynamic";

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
