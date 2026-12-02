"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Download,
  Inbox,
  Mail,
  MessageCircle,
  MessagesSquare,
  Phone,
  Reply,
  Save,
  Search,
  Wrench,
} from "lucide-react";
import { Inquiry, InquiryStatus } from "@/types";
import { useApp } from "@/context/AppProviders";
import {
  AdminPageHeader,
  ConfirmDeleteButton,
  EmptyState,
  INQUIRY_STATUS_META,
  Pill,
  SkeletonRows,
  StatCard,
  downloadCsv,
  formatDateTime,
  timeAgo,
} from "@/components/admin/AdminUI";
import { cn } from "@/lib/utils";

const TYPE_META: Record<Inquiry["type"], { label: string; icon: React.ElementType }> = {
  contact: { label: "Contact form", icon: MessagesSquare },
  technical_consulting: { label: "Technical", icon: Wrench },
  career: { label: "Job application", icon: Briefcase },
};

export default function AdminInquiriesPage() {
  const { notify } = useApp();
  const [inquiries, setInquiries] = useState<Inquiry[] | null>(null);
  const [typeFilter, setTypeFilter] = useState<"all" | Inquiry["type"]>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | InquiryStatus>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const res = await fetch("/api/inquiries", { cache: "no-store" });
    if (res.ok) {
      const list = (await res.json()) as Inquiry[];
      setInquiries(list);
      setSelectedId((cur) => cur ?? list[0]?.id ?? null);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const selected = inquiries?.find((i) => i.id === selectedId) ?? null;

  useEffect(() => {
    setNotes(selected?.adminNotes ?? "");
  }, [selected?.id, selected?.adminNotes]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (inquiries ?? []).filter((i) => {
      if (typeFilter !== "all" && i.type !== typeFilter) return false;
      if (statusFilter !== "all" && i.status !== statusFilter) return false;
      if (!q) return true;
      return [i.name, i.company, i.email, i.phone, i.subject, i.message, i.department]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [inquiries, typeFilter, statusFilter, query]);

  const stats = useMemo(() => {
    const list = inquiries ?? [];
    return {
      fresh: list.filter((i) => i.status === "new").length,
      open: list.filter((i) => i.status === "in_review").length,
      resolved: list.filter((i) => i.status === "resolved").length,
      careers: list.filter((i) => i.type === "career").length,
    };
  }, [inquiries]);

  const update = async (inq: Inquiry, body: Partial<Inquiry>, message: string) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/inquiries/${inq.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        const updated = (await res.json()) as Inquiry;
        setInquiries((prev) => prev?.map((i) => (i.id === updated.id ? updated : i)) ?? null);
        notify(message, inq.name || inq.email);
      }
    } finally {
      setBusy(false);
    }
  };

  const remove = async (inq: Inquiry) => {
    const res = await fetch(`/api/inquiries/${inq.id}`, { method: "DELETE" });
    if (res.ok) {
      notify("Message deleted", inq.subject);
      setInquiries((prev) => {
        const next = prev?.filter((i) => i.id !== inq.id) ?? null;
        setSelectedId(next?.[0]?.id ?? null);
        return next;
      });
    }
  };

  const select = (inq: Inquiry) => {
    setSelectedId(inq.id);
    // Opening a new message moves it to "In progress" so the team knows someone is on it.
    if (inq.status === "new") update(inq, { status: "in_review" }, "Marked as in progress");
  };

  const exportCsv = () =>
    downloadCsv(`italanka-inquiries-${new Date().toISOString().slice(0, 10)}.csv`, [
      ["Date", "Type", "Status", "Name", "Company", "Email", "Phone", "Department", "Subject", "Message", "Role", "Notes"],
      ...filtered.map((i) => [
        i.createdAt,
        TYPE_META[i.type].label,
        INQUIRY_STATUS_META[i.status].label,
        i.name,
        i.company,
        i.email,
        i.phone,
        i.department,
        i.subject,
        i.message,
        i.roleApplied ?? "",
        i.adminNotes ?? "",
      ]),
    ]);

  return (
    <div className="space-y-8">
      <AdminPageHeader
        eyebrow="Operations"
        title="Contact & Inquiries"
        description="Messages from the Contact Us form, technical consulting requests and job applications. Open a message to reply, add notes and mark it resolved."
        actions={
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-white px-4 py-2.5 text-xs font-semibold transition hover:border-red-300 hover:text-red-600"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard index={0} tone="accent" icon={Inbox} label="New messages" value={stats.fresh} hint="Not opened yet" />
        <StatCard index={1} icon={Clock} label="In progress" value={stats.open} hint="Being handled" />
        <StatCard index={2} icon={CheckCircle2} label="Resolved" value={stats.resolved} hint="Closed conversations" />
        <StatCard index={3} icon={Briefcase} label="Job applications" value={stats.careers} hint="From the Careers page" />
      </div>

      <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white shadow-soft lg:grid-cols-[400px_1fr]">
        {/* List */}
        <div className="flex min-h-[560px] flex-col border-b border-[var(--border-subtle)] lg:border-b-0 lg:border-r">
          <div className="space-y-3 border-b border-[var(--border-subtle)] p-4">
            <div className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-soft)] px-3 py-2.5 transition focus-within:border-red-400 focus-within:bg-white">
              <Search className="h-4 w-4 text-[var(--text-muted)]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, company, email or text…"
                className="w-full bg-transparent text-sm focus:outline-none"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as typeof typeFilter)}
                className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-white px-2.5 py-2 text-xs font-semibold focus:outline-none"
              >
                <option value="all">All types</option>
                <option value="contact">Contact form</option>
                <option value="technical_consulting">Technical</option>
                <option value="career">Job applications</option>
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
                className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-white px-2.5 py-2 text-xs font-semibold focus:outline-none"
              >
                <option value="all">All statuses</option>
                <option value="new">New</option>
                <option value="in_review">In progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto lg:max-h-[640px]">
            {inquiries === null ? (
              <div className="p-4">
                <SkeletonRows rows={5} />
              </div>
            ) : filtered.length === 0 ? (
              <div className="p-4">
                <EmptyState icon={Inbox} title="Inbox is clear" body="New messages from the website will appear here." />
              </div>
            ) : (
              <ul className="divide-y divide-[var(--border-subtle)]">
                <AnimatePresence initial={false}>
                  {filtered.map((inq, i) => {
                    const TypeIcon = TYPE_META[inq.type].icon;
                    const active = inq.id === selectedId;
                    return (
                      <motion.li
                        key={inq.id}
                        layout
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ delay: Math.min(i, 10) * 0.03 }}
                      >
                        <button
                          type="button"
                          onClick={() => select(inq)}
                          className={cn(
                            "relative flex w-full gap-3 px-4 py-4 text-left transition",
                            active ? "bg-red-50/60" : "hover:bg-[var(--bg-soft)]"
                          )}
                        >
                          {active && (
                            <motion.span layoutId="inq-active" className="absolute inset-y-0 left-0 w-1 bg-red-600" />
                          )}
                          <span
                            className={cn(
                              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                              inq.status === "new" ? "bg-red-600 text-white" : "bg-[var(--bg-soft)] text-[var(--text-secondary)]"
                            )}
                          >
                            <TypeIcon className="h-4 w-4" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center justify-between gap-2">
                              <span className={cn("truncate text-sm", inq.status === "new" ? "font-black" : "font-semibold")}>
                                {inq.name || inq.email}
                              </span>
                              <span className="shrink-0 text-[11px] text-[var(--text-muted)]">{timeAgo(inq.createdAt)}</span>
                            </span>
                            <span className="block truncate text-xs font-semibold text-[var(--text-primary)]">{inq.subject}</span>
                            <span className="mt-0.5 block truncate text-xs text-[var(--text-muted)]">{inq.message}</span>
                          </span>
                        </button>
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </ul>
            )}
          </div>
        </div>

        {/* Detail */}
        <div className="min-w-0">
          <AnimatePresence mode="wait">
            {selected ? (
              <motion.div
                key={selected.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="flex h-full flex-col"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] p-6">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Pill className={INQUIRY_STATUS_META[selected.status].cls} dot={INQUIRY_STATUS_META[selected.status].dot}>
                        {INQUIRY_STATUS_META[selected.status].label}
                      </Pill>
                      <Pill className="bg-[var(--bg-soft)] text-[var(--text-secondary)] ring-[var(--border-subtle)]">
                        {TYPE_META[selected.type].label}
                      </Pill>
                      {selected.department && (
                        <Pill className="bg-[var(--bg-soft)] text-[var(--text-secondary)] ring-[var(--border-subtle)]">
                          {selected.department}
                        </Pill>
                      )}
                    </div>
                    <h2 className="mt-3 text-xl font-black tracking-tight">{selected.subject}</h2>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">Received {formatDateTime(selected.createdAt)}</p>
                  </div>
                  <ConfirmDeleteButton compact onConfirm={() => remove(selected)} />
                </div>

                <div className="grid flex-1 grid-cols-1 gap-6 p-6 2xl:grid-cols-[1fr_280px]">
                  <div className="space-y-6">
                    <div className="rounded-2xl bg-[var(--bg-soft)] p-5">
                      <p className="whitespace-pre-line font-body text-[15px] leading-relaxed">{selected.message || "—"}</p>
                      {selected.type === "career" && (
                        <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-4 text-xs">
                          {selected.roleApplied && (
                            <Pill className="bg-white text-[var(--text-primary)] ring-[var(--border-subtle)]">Role: {selected.roleApplied}</Pill>
                          )}
                          {selected.experienceYears && (
                            <Pill className="bg-white text-[var(--text-primary)] ring-[var(--border-subtle)]">Experience: {selected.experienceYears} yrs</Pill>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {selected.email && (
                        <a
                          href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}&body=${encodeURIComponent(`Dear ${selected.name || "customer"},\n\nThank you for contacting Italanka Abrasives.\n\n`)}`}
                          className="btn-shine inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-glow transition hover:bg-red-700"
                        >
                          <Reply className="h-4 w-4" /> Reply by email
                        </a>
                      )}
                      {selected.phone && (
                        <a
                          href={`tel:${selected.phone}`}
                          className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-white px-4 py-2.5 text-xs font-semibold transition hover:border-red-300 hover:text-red-600"
                        >
                          <Phone className="h-4 w-4" /> Call
                        </a>
                      )}
                      {selected.phone.replace(/[^0-9]/g, "").length > 6 && (
                        <a
                          href={`https://wa.me/${selected.phone.replace(/[^0-9]/g, "")}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-white px-4 py-2.5 text-xs font-semibold transition hover:border-red-300 hover:text-red-600"
                        >
                          <MessageCircle className="h-4 w-4" /> WhatsApp
                        </a>
                      )}
                    </div>

                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--text-muted)]">Status</p>
                      <div className="mt-2 inline-grid grid-cols-3 gap-1 rounded-xl bg-[var(--bg-soft)] p-1">
                        {(Object.keys(INQUIRY_STATUS_META) as InquiryStatus[]).map((st) => {
                          const active = selected.status === st;
                          return (
                            <button
                              key={st}
                              type="button"
                              disabled={busy}
                              onClick={() => update(selected, { status: st }, `Marked ${INQUIRY_STATUS_META[st].label.toLowerCase()}`)}
                              className={cn(
                                "relative rounded-lg px-4 py-2 text-xs font-semibold transition",
                                active ? "text-[var(--text-primary)]" : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                              )}
                            >
                              {active && <motion.span layoutId="inq-status" className="absolute inset-0 rounded-lg bg-white shadow-soft" />}
                              <span className="relative">{INQUIRY_STATUS_META[st].label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--text-muted)]">Internal notes</p>
                      <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        rows={4}
                        placeholder="e.g. Sent price list on 2 Dec, follow up next week."
                        className="mt-2 w-full resize-none rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-soft)] p-3 text-sm focus:border-red-400 focus:bg-white focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={busy || notes === (selected.adminNotes ?? "")}
                        onClick={() => update(selected, { adminNotes: notes }, "Notes saved")}
                        className="mt-2 inline-flex items-center gap-2 rounded-xl bg-[var(--ink)] px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-600 disabled:opacity-40"
                      >
                        <Save className="h-4 w-4" /> Save notes
                      </button>
                    </div>
                  </div>

                  <div className="h-fit space-y-3 rounded-2xl border border-[var(--border-subtle)] p-5 text-sm">
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--text-muted)]">Sender</p>
                    <p className="text-base font-bold">{selected.name || "—"}</p>
                    {selected.company && (
                      <p className="flex items-center gap-2 text-[var(--text-secondary)]">
                        <Building2 className="h-4 w-4 text-red-600" /> {selected.company}
                      </p>
                    )}
                    {selected.email && (
                      <p className="flex items-center gap-2 break-all text-[var(--text-secondary)]">
                        <Mail className="h-4 w-4 shrink-0 text-red-600" /> {selected.email}
                      </p>
                    )}
                    {selected.phone && (
                      <p className="flex items-center gap-2 text-[var(--text-secondary)]">
                        <Phone className="h-4 w-4 text-red-600" /> {selected.phone}
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="flex h-full min-h-[400px] items-center justify-center p-6">
                <EmptyState icon={MessagesSquare} title="Select a message" body="Choose a message on the left to read and reply." />
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
