import React from "react";
import { readDbCached as readDb } from "@/lib/db";
import { DivisionsClient, DivisionSummary } from "@/components/divisions/DivisionsClient";

// Cached and refreshed in the background (and right after any admin change), so pages open fast.
export const revalidate = 60;

export default async function DivisionsPage() {
  const db = await readDb();
  const categories = [...db.categories].sort((a, b) => a.sortOrder - b.sortOrder);
  const summaries: DivisionSummary[] = categories.map((cat) => {
    const products = db.products.filter((p) => p.active && p.categoryId === cat.id);
    const skus = products.flatMap((p) => p.skus);
    return {
      category: cat,
      productCount: products.length,
      skuCount: skus.length,
      fromPrice: skus.some((s) => s.unitPrice > 0) ? Math.min(...skus.filter((s) => s.unitPrice > 0).map((s) => s.unitPrice)) : null,
    };
  });

  return <DivisionsClient divisions={summaries} currencySymbol={db.settings.currencySymbol} />;
}
