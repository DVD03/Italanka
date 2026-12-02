import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";
import { Inquiry } from "@/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await readDb();
  const sorted = [...db.inquiries].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return NextResponse.json(sorted);
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<Inquiry>;
    const db = await readDb();
    const created: Inquiry = {
      id: `inq-${Date.now()}`,
      type: body.type || "contact",
      name: body.name || "",
      company: body.company || "",
      email: body.email || "",
      phone: body.phone || "",
      department: body.department || "Sales & B2B Quotes",
      subject: body.subject || "General Inquiry",
      message: body.message || "",
      roleApplied: body.roleApplied,
      experienceYears: body.experienceYears,
      status: "new",
      adminNotes: "",
      createdAt: new Date().toISOString(),
    };

    db.inquiries.unshift(created);
    await writeDb(db);
    return NextResponse.json(created, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid inquiry payload" }, { status: 400 });
  }
}
