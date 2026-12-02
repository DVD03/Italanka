import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";
import { Promotion } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const db = await readDb();
  const showAll = new URL(request.url).searchParams.get("all") === "true";
  return NextResponse.json(showAll ? db.promotions : db.promotions.filter((p) => p.active));
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<Promotion>;
    const db = await readDb();
    const created: Promotion = {
      id: `promo-${Date.now()}`,
      code: (body.code || `PROMO${Date.now().toString().slice(-3)}`).toUpperCase().trim(),
      title: body.title || { en: "New B2B Promotion", it: "Nuova Promozione B2B" },
      subtitle: body.subtitle || { en: "", it: "" },
      description: body.description || { en: "", it: "" },
      discountPercent: Number(body.discountPercent) || 10,
      minBoxes: Number(body.minBoxes) || 1,
      validUntil: body.validUntil || "2027-12-31",
      applicableCategorySlug: body.applicableCategorySlug || "",
      highlightProductSlug: body.highlightProductSlug || "",
      badgeText: body.badgeText || "B2B OFFER",
      active: body.active !== undefined ? Boolean(body.active) : true,
    };
    db.promotions.unshift(created);
    await writeDb(db);
    return NextResponse.json(created, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid promotion payload" }, { status: 400 });
  }
}
