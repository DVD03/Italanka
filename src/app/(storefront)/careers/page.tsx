import React from "react";
import { readDb } from "@/lib/db";
import { CareersClient } from "@/components/pages/CareersClient";

export const dynamic = "force-dynamic";

export default async function CareersPage() {
  const db = await readDb();
  return <CareersClient careers={db.careers.filter((c) => c.active)} />;
}
