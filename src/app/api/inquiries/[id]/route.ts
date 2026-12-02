import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";
import { Inquiry } from "@/types";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const updates = (await request.json()) as Partial<Inquiry>;
  const db = await readDb();
  const idx = db.inquiries.findIndex((item) => item.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
  }

  db.inquiries[idx] = {
    ...db.inquiries[idx],
    status: updates.status ?? db.inquiries[idx].status,
    adminNotes: updates.adminNotes ?? db.inquiries[idx].adminNotes,
    updatedAt: new Date().toISOString(),
  };
  await writeDb(db);
  return NextResponse.json(db.inquiries[idx]);
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = await readDb();
  if (!db.inquiries.some((item) => item.id === id)) {
    return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
  }
  db.inquiries = db.inquiries.filter((item) => item.id !== id);
  await writeDb(db);
  return NextResponse.json({ success: true });
}
