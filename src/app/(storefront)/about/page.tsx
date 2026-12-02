import React from "react";
import { readDb } from "@/lib/db";
import { AboutClient } from "@/components/pages/AboutClient";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const db = await readDb();
  return <AboutClient settings={db.settings} />;
}
