import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";
import { getCurrentCustomer } from "@/lib/customer-session";

export const dynamic = "force-dynamic";

export async function GET() {
  const customer = await getCurrentCustomer();
  if (!customer) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const db = await readDb();
  const orders = db.orders
    .filter((o) => o.email.trim().toLowerCase() === customer.email)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      orderType: o.orderType,
      status: o.status,
      totalAmount: o.totalAmount,
      createdAt: o.createdAt,
      itemCount: o.items.length,
      trackingNumber: o.trackingNumber ?? "",
    }));
  return NextResponse.json({ orders }, { headers: { "Cache-Control": "no-store" } });
}
