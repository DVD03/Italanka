import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await readDb();
  return NextResponse.json({
    settings: db.settings,
    categories: [...db.categories].sort((a, b) => a.sortOrder - b.sortOrder),
    products: db.products.filter((p) => p.active),
    promotions: db.promotions.filter((p) => p.active),
    careers: db.careers.filter((c) => c.active),
  });
}
