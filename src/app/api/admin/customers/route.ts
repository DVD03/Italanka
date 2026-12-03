import { NextResponse } from "next/server";
import { deleteCustomer, listCustomers } from "@/lib/customers";

export const dynamic = "force-dynamic";

// Protected by middleware (/api/admin/*).
export async function GET() {
  return NextResponse.json(await listCustomers());
}

export async function DELETE(req: Request) {
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await deleteCustomer(id);
  return NextResponse.json({ ok: true });
}
