import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Lightweight counters used for the admin sidebar badges. */
export async function GET() {
  const db = await readDb();
  return NextResponse.json({
    pendingOrders: db.orders.filter((o) => o.status === "pending").length,
    newInquiries: db.inquiries.filter((i) => i.status === "new").length,
    lowStockSkus: db.products.flatMap((p) => p.skus).filter((s) => s.stockBoxes < 30).length,
    latestOrderId: db.orders[0]?.id ?? null,
    latestInquiryId: db.inquiries[0]?.id ?? null,
  });
}
