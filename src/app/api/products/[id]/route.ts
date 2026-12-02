import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";
import { Product } from "@/types";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = await readDb();
  const product = db.products.find((p) => p.id === id || p.slug === id);
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
  return NextResponse.json(product);
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const updates = (await request.json()) as Partial<Product>;
    const db = await readDb();
    const index = db.products.findIndex((p) => p.id === id || p.slug === id);

    if (index === -1) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const existing = db.products[index];
    const matchedCategory = updates.categoryId
      ? db.categories.find((c) => c.id === updates.categoryId || c.slug === updates.categoryId)
      : updates.categorySlug
      ? db.categories.find((c) => c.slug === updates.categorySlug)
      : db.categories.find((c) => c.id === existing.categoryId);

    const updatedSlug = updates.slug ? slugify(updates.slug) : existing.slug;

    const updated: Product = {
      ...existing,
      ...updates,
      id: existing.id,
      slug: updatedSlug || existing.slug,
      categoryId: matchedCategory ? matchedCategory.id : existing.categoryId,
      categorySlug: matchedCategory ? matchedCategory.slug : existing.categorySlug,
      skus: updates.skus
        ? updates.skus.map((s, idx) => ({
            id: s.id || `sku-${Date.now()}-${idx}`,
            code: s.code,
            grit: s.grit,
            dimensions: s.dimensions,
            boxQty: Number(s.boxQty) || 1,
            unitLabel: s.unitLabel || "BOX",
            unitPrice: Number(s.unitPrice) || 0,
            stockBoxes: Number(s.stockBoxes) || 0,
          }))
        : existing.skus,
    };

    db.products[index] = updated;
    await writeDb(db);
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update product" },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = await readDb();
  const filtered = db.products.filter((p) => p.id !== id && p.slug !== id);
  if (filtered.length === db.products.length) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
  db.products = filtered;
  await writeDb(db);
  return NextResponse.json({ success: true });
}
