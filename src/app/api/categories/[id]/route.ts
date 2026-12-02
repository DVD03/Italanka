import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";
import { Category } from "@/types";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const updates = (await request.json()) as Partial<Category>;
  const db = await readDb();
  const idx = db.categories.findIndex((c) => c.id === id || c.slug === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Category not found" }, { status: 404 });
  }

  const oldSlug = db.categories[idx].slug;
  const nextSlug = updates.slug ? slugify(updates.slug) : oldSlug;

  const updated: Category = {
    ...db.categories[idx],
    ...updates,
    id: db.categories[idx].id,
    slug: nextSlug || oldSlug,
  };

  db.categories[idx] = updated;
  if (nextSlug !== oldSlug) {
    db.products = db.products.map((p) =>
      p.categoryId === updated.id ? { ...p, categorySlug: nextSlug } : p
    );
  }

  await writeDb(db);
  return NextResponse.json(updated);
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = await readDb();
  const target = db.categories.find((c) => c.id === id || c.slug === id);
  if (!target) {
    return NextResponse.json({ error: "Category not found" }, { status: 404 });
  }
  const linked = db.products.filter((p) => p.categoryId === target.id).length;
  if (linked > 0) {
    return NextResponse.json(
      { error: `Move or delete the ${linked} product(s) in this division first.` },
      { status: 409 }
    );
  }
  db.categories = db.categories.filter((c) => c.id !== target.id);
  await writeDb(db);
  return NextResponse.json({ success: true });
}
