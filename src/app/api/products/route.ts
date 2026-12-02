import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";
import { Product } from "@/types";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const db = await readDb();
  const { searchParams } = new URL(request.url);
  const includeInactive = searchParams.get("all") === "true";
  const category = searchParams.get("category");

  let list = includeInactive ? db.products : db.products.filter((p) => p.active);
  if (category && category !== "all") {
    list = list.filter((p) => p.categorySlug === category || p.categoryId === category);
  }
  return NextResponse.json(list);
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<Product>;
    const db = await readDb();

    const baseSlug = slugify(body.slug || body.name?.en || "abrasive-product");
    let uniqueSlug = baseSlug;
    let counter = 2;
    while (db.products.some((p) => p.slug === uniqueSlug)) {
      uniqueSlug = `${baseSlug}-${counter++}`;
    }

    const matchedCategory =
      db.categories.find((c) => c.id === body.categoryId || c.slug === body.categorySlug) ||
      db.categories[0];

    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      slug: uniqueSlug,
      categoryId: matchedCategory?.id || "cat-flap-discs",
      categorySlug: matchedCategory?.slug || "flap-discs",
      name: body.name || { en: "New Abrasive Product", it: "Nuovo Prodotto Abrasivo" },
      shortDescription: body.shortDescription || { en: "", it: "" },
      description: body.description || { en: "", it: "" },
      brand: body.brand || "ITALANKA PRO",
      grainMaterial: body.grainMaterial || { en: "Aluminum Oxide", it: "Ossido di Alluminio" },
      backing: body.backing || { en: "Industrial Cloth", it: "Tela Industriale" },
      bondType: body.bondType || { en: "Full Synthetic Resin", it: "Doppia Resina Sintetica" },
      maxRpm: body.maxRpm || "13,300 RPM",
      applications: body.applications || ["Industrial Steel"],
      visualVariant: body.visualVariant || "flap-disc",
      imageUrl: body.imageUrl || "",
      badge: body.badge || "",
      featured: Boolean(body.featured),
      active: body.active !== undefined ? Boolean(body.active) : true,
      skus:
        body.skus && body.skus.length > 0
          ? body.skus.map((s, idx) => ({
              id: s.id || `sku-${Date.now()}-${idx}`,
              code: s.code || `ITA-SKU-${idx + 1}`,
              grit: s.grit || "P80",
              dimensions: s.dimensions || "125 x 22.23 mm",
              boxQty: Number(s.boxQty) || 10,
              unitLabel: s.unitLabel || "BOX",
              unitPrice: Number(s.unitPrice) || 1.5,
              stockBoxes: Number(s.stockBoxes) || 50,
            }))
          : [
              {
                id: `sku-${Date.now()}-1`,
                code: `ITA-${Date.now().toString().slice(-4)}`,
                grit: "P80",
                dimensions: "125 x 22.23 mm",
                boxQty: 10,
                unitLabel: "BOX",
                unitPrice: 2.5,
                stockBoxes: 50,
              },
            ],
      createdAt: new Date().toISOString(),
    };

    db.products.unshift(newProduct);
    await writeDb(db);
    return NextResponse.json(newProduct, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Invalid product payload" },
      { status: 400 }
    );
  }
}
