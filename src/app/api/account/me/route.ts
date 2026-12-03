import { NextResponse } from "next/server";
import { toPublic } from "@/lib/customers";
import { getCurrentCustomer } from "@/lib/customer-session";

export const dynamic = "force-dynamic";

export async function GET() {
  const customer = await getCurrentCustomer();
  return NextResponse.json(
    { customer: customer ? toPublic(customer) : null },
    { headers: { "Cache-Control": "no-store" } }
  );
}
