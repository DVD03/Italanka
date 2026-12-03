import React from "react";
import { readDbCached as readDb } from "@/lib/db";
import { HomeClient } from "@/components/home/HomeClient";

// Cached and refreshed in the background (and right after any admin change), so pages open fast.
export const revalidate = 60;

export default async function HomePage() {
  const db = await readDb();
  const sorted = [...db.categories].sort((a, b) => a.sortOrder - b.sortOrder);
  const featuredDivisions = sorted.filter((c) => c.featured);
  const categories = featuredDivisions.length ? featuredDivisions : sorted;
  const featuredProducts = db.products.filter((p) => p.active && p.featured).slice(0, 4);

  return (
    <HomeClient
      settings={db.settings}
      categories={categories}
      featuredProducts={featuredProducts}
    />
  );
}
