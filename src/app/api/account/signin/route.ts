import { NextResponse } from "next/server";
import { findCustomerByEmail, toPublic, updateCustomer, verifyPassword } from "@/lib/customers";
import { setCustomerCookie } from "@/lib/customer-session";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: { email?: unknown; password?: unknown } = {};
  try {
    body = await req.json();
  } catch {
    /* empty */
  }
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  const customer = email ? await findCustomerByEmail(email) : null;
  if (!customer || !verifyPassword(password, customer.passwordHash)) {
    await new Promise((r) => setTimeout(r, 500));
    return NextResponse.json({ error: "Wrong email or password." }, { status: 401 });
  }

  const lastLoginAt = new Date().toISOString();
  await updateCustomer(customer.id, { lastLoginAt }).catch(() => null);
  return setCustomerCookie(NextResponse.json({ customer: toPublic({ ...customer, lastLoginAt }) }), customer.id);
}
