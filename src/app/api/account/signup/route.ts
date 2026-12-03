import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";
import { findCustomerByEmail, hashPassword, insertCustomer, toPublic, type CustomerRecord } from "@/lib/customers";
import { setCustomerCookie } from "@/lib/customer-session";

export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function str(v: unknown, max = 200): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export async function POST(req: Request) {
  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
  } catch {
    /* empty */
  }

  const email = str(body.email).toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";
  const name = str(body.name);
  const company = str(body.company);

  if (!name || !company) return NextResponse.json({ error: "Please enter your name and company." }, { status: 400 });
  if (!EMAIL_RE.test(email)) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  if (password.length < 8) return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });

  if (await findCustomerByEmail(email)) {
    return NextResponse.json({ error: "An account with this email already exists. Please sign in." }, { status: 409 });
  }

  const customer: CustomerRecord = {
    id: `cus-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    email,
    name,
    company,
    phone: str(body.phone, 50),
    vatNumber: str(body.vatNumber, 50),
    sector: str(body.sector, 100),
    country: str(body.country, 80),
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
    lastLoginAt: new Date().toISOString(),
  };

  try {
    await insertCustomer(customer);
  } catch {
    return NextResponse.json({ error: "An account with this email already exists. Please sign in." }, { status: 409 });
  }

  // Let the team know in the admin inbox.
  try {
    const db = await readDb();
    db.inquiries.unshift({
      id: `inq-${Date.now()}`,
      type: "contact",
      name: customer.name,
      company: customer.company,
      email: customer.email,
      phone: customer.phone,
      department: "Trade Account Onboarding",
      subject: `New trade account: ${customer.company}`,
      message: `A new customer account was created.\nCompany: ${customer.company}\nVAT / BRN: ${customer.vatNumber || "-"}\nSector: ${customer.sector || "-"}\nCountry: ${customer.country || "-"}`,
      status: "new",
      adminNotes: "",
      createdAt: new Date().toISOString(),
    });
    await writeDb(db);
  } catch {
    // The account is created even if the notification fails.
  }

  return setCustomerCookie(NextResponse.json({ customer: toPublic(customer) }, { status: 201 }), customer.id);
}
