"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Bell,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  Settings,
  ShoppingBag,
  Tag,
  Users,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { useApp } from "@/context/AppProviders";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { cn } from "@/lib/utils";

interface Summary {
  pendingOrders: number;
  newInquiries: number;
  lowStockSkus: number;
  latestOrderId: string | null;
  latestInquiryId: string | null;
}

type BadgeKey = "pendingOrders" | "newInquiries" | "lowStockSkus";

const ADMIN_NAV: {
  href: string;
  label: string;
  icon: React.ElementType;
  exact: boolean;
  badge?: BadgeKey;
  group: "main" | "catalog" | "system";
}[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true, group: "main" },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag, exact: false, badge: "pendingOrders", group: "main" },
  { href: "/admin/inquiries", label: "Contact & Inquiries", icon: Inbox, exact: false, badge: "newInquiries", group: "main" },
  { href: "/admin/customers", label: "Customers", icon: Users, exact: false, group: "main" },
  { href: "/admin/products", label: "Products & SKUs", icon: Package, exact: false, badge: "lowStockSkus", group: "catalog" },
  { href: "/admin/categories", label: "Divisions", icon: FolderKanban, exact: false, group: "catalog" },
  { href: "/admin/promotions", label: "Promotions", icon: Tag, exact: false, group: "catalog" },
  { href: "/admin/settings", label: "Settings", icon: Settings, exact: false, group: "system" },
];

const GROUP_LABEL = { main: "Operations", catalog: "Catalog", system: "System" } as const;

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // The login page has its own full-screen layout.
  if (pathname === "/admin/login") return <>{children}</>;
  return <AdminShellInner>{children}</AdminShellInner>;
}

async function logout() {
  try {
    await fetch("/api/auth/logout", { method: "POST" });
  } finally {
    window.location.assign("/admin/login");
  }
}

function AdminShellInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { notify } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [summary, setSummary] = useState<Summary | null>(null);
  const lastSeen = useRef<{ order: string | null; inquiry: string | null } | null>(null);

  // Poll lightweight counters so badges stay fresh and new orders/messages raise a toast.
  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const res = await fetch("/api/admin/summary", { cache: "no-store" });
        if (!res.ok || !alive) return;
        const data = (await res.json()) as Summary;
        if (lastSeen.current) {
          if (data.latestOrderId && data.latestOrderId !== lastSeen.current.order) {
            notify("New order received", "Open Orders to review it");
          }
          if (data.latestInquiryId && data.latestInquiryId !== lastSeen.current.inquiry) {
            notify("New contact message", "Open Contact & Inquiries");
          }
        }
        lastSeen.current = { order: data.latestOrderId, inquiry: data.latestInquiryId };
        setSummary(data);
      } catch {
        // ignore network hiccups
      }
    };
    load();
    const t = setInterval(load, 20000);
    return () => {
      alive = false;
      clearInterval(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => setSidebarOpen(false), [pathname]);

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  const current = ADMIN_NAV.find((n) => isActive(n.href, n.exact));
  const totalAlerts = (summary?.pendingOrders ?? 0) + (summary?.newInquiries ?? 0);

  const NavList = () => (
    <nav className="space-y-6">
      {(Object.keys(GROUP_LABEL) as (keyof typeof GROUP_LABEL)[]).map((group) => (
        <div key={group}>
          <p className="px-3 text-[10px] font-bold uppercase tracking-[0.24em] text-[var(--text-muted)]">
            {GROUP_LABEL[group]}
          </p>
          <div className="mt-2 space-y-1">
            {ADMIN_NAV.filter((n) => n.group === group).map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href, item.exact);
              const count = item.badge && summary ? summary[item.badge] : 0;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                    active
                      ? "text-red-700"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-soft)] hover:text-[var(--text-primary)]"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="admin-nav-active"
                      className="absolute inset-0 rounded-xl bg-red-50 ring-1 ring-inset ring-red-100"
                      transition={{ type: "spring", stiffness: 420, damping: 36 }}
                    />
                  )}
                  {active && (
                    <motion.span
                      layoutId="admin-nav-bar"
                      className="absolute -left-4 top-2 bottom-2 w-1 rounded-r-full bg-red-600"
                    />
                  )}
                  <Icon className="relative h-[18px] w-[18px]" />
                  <span className="relative flex-1">{item.label}</span>
                  {count > 0 && (
                    <motion.span
                      key={count}
                      initial={{ scale: 0.5 }}
                      animate={{ scale: 1 }}
                      className={cn(
                        "relative min-w-[22px] rounded-full px-1.5 py-0.5 text-center text-[11px] font-bold",
                        item.badge === "lowStockSkus"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-red-600 text-white"
                      )}
                    >
                      {count}
                    </motion.span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-[var(--bg-soft)] text-[var(--text-primary)]">
      {/* Desktop sidebar */}
      <aside className="no-print sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-[var(--border-subtle)] bg-white lg:flex">
        <div className="flex h-[72px] items-center border-b border-[var(--border-subtle)] px-5">
          <Link href="/admin">
            <BrandLogo companyName="ITALANKA ERP" />
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-6">
          <NavList />
        </div>
        <div className="border-t border-[var(--border-subtle)] p-4">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] px-4 py-3 text-xs font-bold uppercase tracking-wider transition hover:border-red-300 hover:text-red-600"
          >
            <span>View website</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={logout}
            className="mt-2 flex w-full items-center justify-between rounded-xl px-4 py-3 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] transition hover:bg-red-50 hover:text-red-600"
          >
            <span>Log out</span>
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </aside>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-[80] lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/30 backdrop-blur-sm"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              className="absolute inset-y-0 left-0 flex w-72 flex-col bg-white shadow-2xl"
            >
              <div className="flex h-[72px] items-center justify-between border-b border-[var(--border-subtle)] px-5">
                <BrandLogo companyName="ITALANKA ERP" />
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Close menu"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-4 py-6">
                <NavList />
              </div>
              <div className="border-t border-[var(--border-subtle)] p-4">
                <button
                  type="button"
                  onClick={logout}
                  className="flex w-full items-center justify-between rounded-xl border border-[var(--border-subtle)] px-4 py-3 text-xs font-bold uppercase tracking-wider transition hover:border-red-300 hover:text-red-600"
                >
                  <span>Log out</span>
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-40 flex h-[72px] items-center justify-between gap-4 border-b border-[var(--border-subtle)] glass-header px-4 sm:px-6 lg:px-10">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[var(--text-muted)]">
                Admin ERP
              </p>
              <p className="text-sm font-bold">{current?.label ?? "Dashboard"}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle className="rounded-xl" />
            <Link
              href={totalAlerts > 0 && (summary?.pendingOrders ?? 0) === 0 ? "/admin/inquiries" : "/admin/orders"}
              aria-label="Notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-white transition hover:border-red-300 hover:text-red-600"
            >
              <Bell className="h-4 w-4" />
              {totalAlerts > 0 && (
                <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                  {totalAlerts}
                </span>
              )}
            </Link>
            <Link
              href="/admin/products/new"
              className="btn-shine inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-glow transition hover:bg-red-700"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Add product</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-10">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
