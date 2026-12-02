import React from "react";
import { readDb } from "@/lib/db";
import { DivisionsClient, DivisionSummary } from "@/components/divisions/DivisionsClient";

export const dynamic = "force-dynamic";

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
      fromPrice: skus.length ? Math.min(...skus.map((s) => s.unitPrice)) : null,
    };
  });

  return <DivisionsClient divisions={summaries} currencySymbol={db.settings.currencySymbol} />;
}
