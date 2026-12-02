import React from "react";
import { notFound } from "next/navigation";
import { readDb } from "@/lib/db";
import { ProductDetailClient } from "@/components/products/ProductDetailClient";

// Cached and refreshed in the background (and right after any admin change), so pages open fast.
export const revalidate = 60;

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = await readDb();
  const product = db.products.find((p) => p.slug === slug || p.id === slug);

  if (!product) {
    notFound();
  }

  const category = db.categories.find((c) => c.id === product.categoryId);
  const related = db.products
    .filter((p) => p.active && p.id !== product.id && p.categoryId === product.categoryId)
    .slice(0, 4);

  return (
    <ProductDetailClient
      product={product}
      category={category}
      relatedProducts={related}
      currencySymbol={db.settings.currencySymbol}
    />
  );
}
