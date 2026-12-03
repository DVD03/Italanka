import React from "react";
import { readDbCached as readDb } from "@/lib/db";
import { AboutClient } from "@/components/pages/AboutClient";

// Cached and refreshed in the background (and right after any admin change), so pages open fast.
export const revalidate = 60;

export default async function AboutPage() {
  const db = await readDb();
  return <AboutClient settings={db.settings} />;
}
