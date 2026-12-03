import React from "react";
import { readDbCached as readDb } from "@/lib/db";
import { CatalogClient } from "@/components/products/CatalogClient";

// Cached and refreshed in the background (and right after any admin change), so pages open fast.
export const revalidate = 60;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; brand?: string }>;
}) {
  const params = await searchParams;
  const db = await readDb();
  const categories = [...db.categories].sort((a, b) => a.sortOrder - b.sortOrder);
  const products = db.products.filter((p) => p.active);

  return (
    <CatalogClient
      categories={categories}
      products={products}
      currencySymbol={db.settings.currencySymbol}
      initialCategory={params.category || "all"}
      initialQuery={params.q || ""}
      initialBrand={params.brand || "ALL"}
    />
  );
}
