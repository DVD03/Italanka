import React from "react";
import { notFound } from "next/navigation";
import { readDb } from "@/lib/db";
import { DivisionDetailClient } from "@/components/divisions/DivisionDetailClient";

// Cached and refreshed in the background (and right after any admin change), so pages open fast.
export const revalidate = 60;

export default async function DivisionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = await readDb();
  const categories = [...db.categories].sort((a, b) => a.sortOrder - b.sortOrder);
  const division = categories.find((c) => c.slug === slug || c.id === slug);
  if (!division) notFound();

  const products = db.products.filter((p) => p.active && p.categoryId === division.id);
  const promotion = db.promotions.find(
    (p) => p.active && p.applicableCategorySlug === division.slug
  );

  return (
    <DivisionDetailClient
      division={division}
      products={products}
      otherDivisions={categories.filter((c) => c.id !== division.id)}
      promotion={promotion}
      settings={db.settings}
    />
  );
}
