import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";
import { DatabaseSchema, Order, OrderStatus, PaymentStatus } from "@/types";

export const dynamic = "force-dynamic";

const STATUSES: OrderStatus[] = ["pending", "confirmed", "processing", "dispatched", "completed", "cancelled"];
const PAYMENT: PaymentStatus[] = ["unpaid", "partial", "paid"];

function findOrderIndex(db: DatabaseSchema, id: string) {
  return db.orders.findIndex((o) => o.id === id || o.orderNumber === id);
}

/** Moves stock for a purchase order: +1 returns boxes to stock, -1 takes them out. */
function adjustStock(db: DatabaseSchema, order: Order, direction: 1 | -1) {
  if (order.orderType !== "purchase_order") return;
  for (const item of order.items) {
    const sku = db.products.find((p) => p.id === item.productId)?.skus.find((s) => s.id === item.skuId);
    if (sku) sku.stockBoxes = Math.max(0, sku.stockBoxes + direction * item.boxesOrdered);
  }
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = await readDb();
  const order = db.orders.find((o) => o.id === id || o.orderNumber === id);
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  return NextResponse.json(order);
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const updates = (await request.json()) as Partial<Order> & { statusNote?: string };
  const db = await readDb();
  const idx = findOrderIndex(db, id);
  if (idx === -1) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const current = db.orders[idx];
  const now = new Date().toISOString();
  const history = current.statusHistory?.length
    ? [...current.statusHistory]
    : [{ status: "pending" as OrderStatus, at: current.createdAt }];
  const next: Order = { ...current, statusHistory: history, updatedAt: now };

  if (updates.status && STATUSES.includes(updates.status) && updates.status !== current.status) {
    // Return stock when a purchase order is cancelled, take it again if it is re-opened.
    if (updates.status === "cancelled" && !current.stockRestored) {
      adjustStock(db, current, 1);
      next.stockRestored = true;
    } else if (current.status === "cancelled" && current.stockRestored) {
      adjustStock(db, current, -1);
      next.stockRestored = false;
    }
    next.status = updates.status;
    history.push({ status: updates.status, at: now, note: updates.statusNote || undefined });
  }
  if (updates.paymentStatus && PAYMENT.includes(updates.paymentStatus)) {
    next.paymentStatus = updates.paymentStatus;
  }
  if (typeof updates.trackingNumber === "string") next.trackingNumber = updates.trackingNumber.trim();
  if (typeof updates.adminNotes === "string") next.adminNotes = updates.adminNotes;
  if (typeof updates.notes === "string") next.notes = updates.notes;

  db.orders[idx] = next;
  await writeDb(db);
  return NextResponse.json(next);
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = await readDb();
  const idx = findOrderIndex(db, id);
  if (idx === -1) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }
  const order = db.orders[idx];
  // Deleting an open purchase order gives its boxes back to stock.
  if (order.status !== "cancelled" && order.status !== "completed" && order.status !== "dispatched") {
    adjustStock(db, order, 1);
  }
  db.orders.splice(idx, 1);
  await writeDb(db);
  return NextResponse.json({ success: true });
}
