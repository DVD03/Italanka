import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";
import { Order, OrderItem } from "@/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await readDb();
  const sorted = [...db.orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return NextResponse.json(sorted);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const db = await readDb();

    const items: OrderItem[] = (body.items || []).map((item: OrderItem) => {
      const boxTotal = item.unitPrice * item.boxQty * item.boxesOrdered;
      return {
        ...item,
        lineTotal: Number(boxTotal.toFixed(2)),
      };
    });

    if (items.length === 0) {
      return NextResponse.json({ error: "Cart items required" }, { status: 400 });
    }

    const subtotal = Number(items.reduce((acc, item) => acc + item.lineTotal, 0).toFixed(2));
    const totalBoxes = items.reduce((acc, item) => acc + item.boxesOrdered, 0);

    let discountAmount = 0;
    const rawCode = body.promoCode ? String(body.promoCode).toUpperCase().trim() : "";
    let appliedCode: string | undefined;

    if (rawCode) {
      const promo = db.promotions.find((p) => p.active && p.code === rawCode);
      if (promo && totalBoxes >= promo.minBoxes) {
        discountAmount = Number(((subtotal * promo.discountPercent) / 100).toFixed(2));
        appliedCode = promo.code;
      }
    } else if (totalBoxes >= 10) {
      // Automatic volume tier if >= 10 boxes and no explicit code
      const autoPromo = db.promotions.find((p) => p.active && p.code === "PROBULK15");
      if (autoPromo) {
        discountAmount = Number(((subtotal * autoPromo.discountPercent) / 100).toFixed(2));
        appliedCode = autoPromo.code;
      }
    }

    const taxable = Math.max(0, subtotal - discountAmount);
    const taxAmount = Number(((taxable * db.settings.taxPercent) / 100).toFixed(2));
    const totalAmount = Number((taxable + taxAmount).toFixed(2));

    const maxSeq = db.orders.reduce((max, o) => {
      const n = parseInt(o.orderNumber.split("-").pop() || "0", 10);
      return Number.isFinite(n) && n > max ? n : max;
    }, 1041);
    const orderSeq = maxSeq + 1;
    const createdOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: `ORD-2026-${orderSeq}`,
      orderType: body.orderType === "quote_request" ? "quote_request" : "purchase_order",
      companyName: body.companyName || "Industrial Client",
      contactName: body.contactName || "",
      email: body.email || "",
      phone: body.phone || "",
      vatNumber: body.vatNumber || "",
      shippingAddress: body.shippingAddress || "",
      city: body.city || "",
      country: body.country || "Sri Lanka",
      notes: body.notes || "",
      promoCode: appliedCode,
      subtotal,
      discountAmount,
      taxAmount,
      totalAmount,
      status: "pending",
      items,
      createdAt: new Date().toISOString(),
      paymentStatus: "unpaid",
      adminNotes: "",
      statusHistory: [{ status: "pending", at: new Date().toISOString(), note: "Order received from storefront" }],
    };

    // Deduct stock for purchase orders
    if (createdOrder.orderType === "purchase_order") {
      for (const item of items) {
        const prod = db.products.find((p) => p.id === item.productId);
        if (prod) {
          const sku = prod.skus.find((s) => s.id === item.skuId);
          if (sku) {
            sku.stockBoxes = Math.max(0, sku.stockBoxes - item.boxesOrdered);
          }
        }
      }
    }

    db.orders.unshift(createdOrder);
    await writeDb(db);
    return NextResponse.json(createdOrder, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create order" },
      { status: 400 }
    );
  }
}
