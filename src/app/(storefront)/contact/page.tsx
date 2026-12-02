import React from "react";
import { readDb } from "@/lib/db";
import { ContactClient } from "@/components/pages/ContactClient";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const db = await readDb();
  return <ContactClient settings={db.settings} />;
}
