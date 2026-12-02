import { NextRequest, NextResponse } from "next/server";
import { readDb, resetDb, writeDb } from "@/lib/db";
import { SiteSettings } from "@/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await readDb();
  return NextResponse.json(db.settings);
}

export async function PUT(request: NextRequest) {
  try {
    const updates = (await request.json()) as Partial<SiteSettings>;
    const db = await readDb();
    db.settings = {
      ...db.settings,
      ...updates,
      taxPercent:
        updates.taxPercent !== undefined ? Number(updates.taxPercent) : db.settings.taxPercent,
    };
    await writeDb(db);
    return NextResponse.json(db.settings);
  } catch {
    return NextResponse.json({ error: "Invalid settings payload" }, { status: 400 });
  }
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  if (body.action === "reset") {
    const fresh = await resetDb();
    return NextResponse.json({ success: true, settings: fresh.settings });
  }
  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}
