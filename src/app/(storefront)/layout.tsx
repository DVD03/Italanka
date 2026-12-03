import React from "react";
import { readDbCached as readDb } from "@/lib/db";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";

// Cached and refreshed in the background (and right after any admin change), so pages open fast.
export const revalidate = 60;

export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const db = await readDb();
  const sortedCategories = [...db.categories].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar companyName={db.settings.companyName} categories={sortedCategories} />
      <CartDrawer currencySymbol={db.settings.currencySymbol} />
      <main className="flex-1 pt-20">{children}</main>
      <Footer settings={db.settings} categories={sortedCategories} />
    </div>
  );
}
