import type { Metadata } from "next";
import { AccountClient } from "@/components/auth/AccountClient";

export const metadata: Metadata = {
  title: "My account | Italanka Abrasive",
  robots: { index: false, follow: false },
};

export default function AccountPage() {
  return <AccountClient />;
}
