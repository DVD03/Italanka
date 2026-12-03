"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Download, Search, Users } from "lucide-react";
import {
  AdminPageHeader,
  ConfirmDeleteButton,
  EmptyState,
  SkeletonRows,
  downloadCsv,
  formatDateTime,
} from "@/components/admin/AdminUI";
import { useApp } from "@/context/AppProviders";

interface Customer {
  id: string;
  email: string;
  name: string;
  company: string;
  phone: string;
  vatNumber: string;
  sector: string;
  country: string;
  createdAt: string;
  lastLoginAt?: string;
}

export default function AdminCustomersPage() {
  const { notify } = useApp();
  const [customers, setCustomers] = useState<Customer[] | null>(null);
  const [q, setQ] = useState("");

  const load = async () => {
    const res = await fetch("/api/admin/customers", { cache: "no-store" });
    setCustomers(res.ok ? await res.json() : []);
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!customers) return [];
    if (!term) return customers;
    return customers.filter((c) =>
      [c.name, c.company, c.email, c.phone, c.country, c.vatNumber].join(" ").toLowerCase().includes(term)
    );
  }, [customers, q]);

  const remove = async (id: string) => {
    await fetch(`/api/admin/customers?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    notify("Customer account deleted");
    await load();
  };

  const exportCsv = () =>
    downloadCsv("italanka-customers.csv", [
      ["Company", "Name", "Email", "Phone", "VAT", "Country", "Sector", "Created", "Last login"],
      ...filtered.map((c) => [
        c.company,
        c.name,
        c.email,
        c.phone,
        c.vatNumber,
        c.country,
        c.sector,
        c.createdAt,
        c.lastLoginAt ?? "",
      ]),
    ]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Customers"
        title="Trade accounts"
        description="Customers who signed up on the website. They can sign in, check out faster and see their orders."
        actions={
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-white px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition hover:border-red-300 hover:text-red-600"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
        }
      />

      <label className="relative block max-w-md">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search name, company, email…"
          className="w-full rounded-xl border border-[var(--border-subtle)] bg-white py-2.5 pl-11 pr-4 text-sm outline-none focus:border-red-500"
        />
      </label>

      {customers === null ? (
        <SkeletonRows rows={5} />
      ) : filtered.length === 0 ? (
        <EmptyState icon={Users} title="No customer accounts yet" body="New sign-ups from the website will appear here." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-soft)] text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              <tr>
                <th className="px-5 py-3">Company</th>
                <th className="px-5 py-3">Contact</th>
                <th className="px-5 py-3">Country / sector</th>
                <th className="px-5 py-3">Joined</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td className="px-5 py-4">
                    <p className="font-bold">{c.company}</p>
                    <p className="text-xs text-[var(--text-muted)]">{c.vatNumber || "No VAT"}</p>
                  </td>
                  <td className="px-5 py-4">
                    <p>{c.name}</p>
                    <a href={`mailto:${c.email}`} className="text-xs text-red-600 hover:underline">
                      {c.email}
                    </a>
                    <p className="text-xs text-[var(--text-muted)]">{c.phone}</p>
                  </td>
                  <td className="px-5 py-4">
                    <p>{c.country || "—"}</p>
                    <p className="text-xs text-[var(--text-muted)]">{c.sector}</p>
                  </td>
                  <td className="px-5 py-4 text-xs text-[var(--text-secondary)]">
                    {formatDateTime(c.createdAt)}
                    {c.lastLoginAt && <p className="text-[var(--text-muted)]">Last login {formatDateTime(c.lastLoginAt)}</p>}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <ConfirmDeleteButton onConfirm={() => remove(c.id)} compact />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
