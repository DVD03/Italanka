import React from "react";
import { readDbCached as readDb } from "@/lib/db";
import { CareersClient } from "@/components/pages/CareersClient";

// Cached and refreshed in the background (and right after any admin change), so pages open fast.
export const revalidate = 60;

export default async function CareersPage() {
  const db = await readDb();
  return <CareersClient careers={db.careers.filter((c) => c.active)} />;
}
