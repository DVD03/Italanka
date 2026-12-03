import { NextResponse } from "next/server";
import { clearCustomerCookie } from "@/lib/customer-session";

export async function POST() {
  return clearCustomerCookie(NextResponse.json({ ok: true }));
}
