import React from "react";
import { readDbCached as readDb } from "@/lib/db";
import { ContactClient } from "@/components/pages/ContactClient";

// Cached and refreshed in the background (and right after any admin change), so pages open fast.
export const revalidate = 60;

export default async function ContactPage() {
  const db = await readDb();
  return <ContactClient settings={db.settings} />;
}
