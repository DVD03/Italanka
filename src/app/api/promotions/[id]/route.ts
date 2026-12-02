import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";
import { Promotion } from "@/types";

export const dynamic = "force-dynamic";

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const updates = (await request.json()) as Partial<Promotion>;
  const db = await readDb();
  const idx = db.promotions.findIndex((p) => p.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Promotion not found" }, { status: 404 });
  }
  const updated: Promotion = {
    ...db.promotions[idx],
    ...updates,
    id: db.promotions[idx].id,
    code: updates.code ? updates.code.toUpperCase().trim() : db.promotions[idx].code,
  };
  db.promotions[idx] = updated;
  await writeDb(db);
  return NextResponse.json(updated);
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = await readDb();
  db.promotions = db.promotions.filter((p) => p.id !== id);
  await writeDb(db);
  return NextResponse.json({ success: true });
}
