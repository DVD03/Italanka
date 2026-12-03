import React from "react";
import { notFound } from "next/navigation";
import { readDbCached as readDb } from "@/lib/db";
import { ProductDetailClient } from "@/components/products/ProductDetailClient";

// Cached and refreshed in the background (and right after any admin change), so pages open fast.
export const revalidate = 60;

/** Build every product page ahead of time, so it opens instantly. */
export async function generateStaticParams() {
  try {
    const db = await readDb();
    return db.products.filter((p) => p.active).map((item) => ({ slug: item.slug }));
  } catch {
    return [];
  }
}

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
