import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";
import { Category } from "@/types";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await readDb();
  const sorted = [...db.categories].sort((a, b) => a.sortOrder - b.sortOrder);
  return NextResponse.json(sorted);
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<Category>;
    const db = await readDb();
    const baseSlug = slugify(body.slug || body.name?.en || "division") || "division";
    let slug = baseSlug;
    for (let n = 2; db.categories.some((c) => c.slug === slug); n++) slug = `${baseSlug}-${n}`;

    const created: Category = {
      id: `cat-${Date.now()}`,
      slug,
      name: body.name || { en: "New Division", it: "Nuova Divisione" },
      subtitle: body.subtitle || { en: "", it: "" },
      description: body.description || { en: "", it: "" },
      visualStyle: body.visualStyle || "crimson-disc",
      imageUrl: body.imageUrl || "",
      featured: body.featured !== undefined ? Boolean(body.featured) : true,
      sortOrder: Number(body.sortOrder) || db.categories.length + 1,
    };

    db.categories.push(created);
    await writeDb(db);
    return NextResponse.json(created, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid category payload" }, { status: 400 });
  }
}
