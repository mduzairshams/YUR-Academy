"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
  Mail,
  Search,
  Trash2,
  X,
} from "lucide-react";

type ContactStatus = "New" | "Reviewed" | "Resolved";

export interface ContactRecord {
  _id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  subject: string;
  message: string;
  status: ContactStatus;
  adminNotes: string;
  submittedAt: string;
}

const CONTACT_BADGE: Record<ContactStatus, string> = {
  New: "border-indigo-200 bg-indigo-50 text-indigo-700",
  Reviewed: "border-amber-200 bg-amber-50 text-amber-800",
  Resolved: "border-emerald-200 bg-emerald-50 text-emerald-700",
};

function formatDate(dateStr?: string | null): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function ContactMessagesPanel({
  initialContactId,
}: {
  initialContactId?: string | null;
}) {
  const [messages, setMessages] = useState<ContactRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 1,
  });

  const [selected, setSelected] = useState<ContactRecord | null>(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        sort: sortOrder,
        page: String(page),
        limit: "10",
      });
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter !== "all") params.set("status", statusFilter);

      const res = await fetch(`/api/admin/contacts?${params.toString()}`, {
        cache: "no-store",
      });
      const data = (await res.json()) as {
        ok?: boolean;
        messages?: ContactRecord[];
        pagination?: { page: number; total: number; totalPages: number };
      };
      if (res.ok && data.ok) {
        const list = data.messages ?? [];
        setMessages(list);
        if (data.pagination) setPagination(data.pagination);
        if (initialContactId) {
          const match = list.find((m) => m._id === initialContactId);
          if (match) {
            setSelected(match);
            setNotesDraft(match.adminNotes || "");
          }
        }
      }
    } finally {
      setLoading(false);
    }
  }, [initialContactId, page, search, sortOrder, statusFilter]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const handleUpdate = async (
    id: string,
    payload: { status?: ContactStatus; adminNotes?: string },
    msg: string
  ) => {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/contacts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        contact?: ContactRecord;
      };
      if (res.ok && data.ok && data.contact) {
        setSelected(data.contact);
        setFeedback(msg);
        await loadMessages();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/contacts/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setSelected(null);
        await loadMessages();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Filter Bar */}
      <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-12">
        <div className="relative lg:col-span-6">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            placeholder="Search by name, email, or subject..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg border border-slate-300 py-2 pr-3 pl-9 text-sm focus:border-[#6D28D9] focus:outline-none"
          />
        </div>

        <div className="lg:col-span-3">
          <select
            aria-label="Filter contact status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#6D28D9] focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="New">New</option>
            <option value="Reviewed">Reviewed</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>

        <div className="lg:col-span-3">
          <select
            aria-label="Sort contact messages"
            value={sortOrder}
            onChange={(e) =>
              setSortOrder(e.target.value === "oldest" ? "oldest" : "newest")
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#6D28D9] focus:outline-none"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Sender</th>
                <th className="px-5 py-3.5">Subject</th>
                <th className="px-5 py-3.5">Email</th>
                <th className="px-5 py-3.5">Phone</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate-500">
                    <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                  </td>
                </tr>
              ) : messages.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate-500">
                    No contact messages found.
                  </td>
                </tr>
              ) : (
                messages.map((m) => (
                  <tr
                    key={m._id}
                    onClick={() => {
                      setSelected(m);
                      setNotesDraft(m.adminNotes || "");
                      setFeedback(null);
                    }}
                    className="cursor-pointer transition-colors hover:bg-slate-50"
                  >
                    <td className="px-5 py-4 font-semibold text-[#0B1F3A]">
                      {m.fullName}
                    </td>
                    <td className="px-5 py-4 text-slate-700">{m.subject}</td>
                    <td className="px-5 py-4 text-slate-600">{m.email}</td>
                    <td className="px-5 py-4 font-mono text-xs text-slate-600">
                      {m.phoneNumber}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {formatDate(m.submittedAt)}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          CONTACT_BADGE[m.status] || CONTACT_BADGE.New
                        }`}
                      >
                        {m.status}
                      </span>
                    </td>
                    <td
                      className="px-5 py-4 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelected(m);
                          setNotesDraft(m.adminNotes || "");
                          setFeedback(null);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-100"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 px-5 py-3.5 text-xs text-slate-600">
          <span>
            Showing {messages.length} of {pagination.total} messages
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1.5 font-semibold text-[#0B1F3A] disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Prev</span>
            </button>
            <span className="font-semibold">
              Page {pagination.page} / {pagination.totalPages}
            </span>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() =>
                setPage((p) => Math.min(pagination.totalPages, p + 1))
              }
              className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1.5 font-semibold text-[#0B1F3A] disabled:opacity-40"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Contact Message Slide-Over */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setSelected(null)}
          />
          <div className="relative z-10 flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <Mail className="h-5 w-5 text-[#6D28D9]" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9]">
                    Contact Message
                  </p>
                  <h2 className="text-base font-bold text-[#0B1F3A]">
                    {selected.fullName}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close message panel"
                className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                <div>
                  <p className="text-xs text-slate-500">Submitted On</p>
                  <p className="text-sm font-semibold text-[#0B1F3A]">
                    {formatDate(selected.submittedAt)}
                  </p>
                </div>
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                    CONTACT_BADGE[selected.status] || CONTACT_BADGE.New
                  }`}
                >
                  {selected.status}
                </span>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Update Status
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(["New", "Reviewed", "Resolved"] as ContactStatus[]).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        disabled={saving}
                        onClick={() =>
                          handleUpdate(
                            selected._id,
                            { status: st },
                            `Marked as ${st}.`
                          )
                        }
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50 disabled:opacity-50"
                      >
                        Mark {st}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-4">
                <dl className="divide-y divide-slate-100 text-sm">
                  <div className="flex justify-between gap-4 py-2">
                    <dt className="text-slate-500">Email</dt>
                    <dd className="font-medium text-[#0B1F3A]">
                      {selected.email}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2">
                    <dt className="text-slate-500">Phone</dt>
                    <dd className="font-mono text-xs font-medium text-[#0B1F3A]">
                      {selected.phoneNumber}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2">
                    <dt className="text-slate-500">Subject</dt>
                    <dd className="font-semibold text-[#0B1F3A]">
                      {selected.subject}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Message
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                  {selected.message}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 p-4">
                <label
                  htmlFor="contact-admin-notes"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
                >
                  Admin Notes
                </label>
                <textarea
                  id="contact-admin-notes"
                  rows={3}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  className="mt-2 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#6D28D9] focus:outline-none"
                />
                <div className="mt-2.5 flex items-center justify-between">
                  <span className="text-xs text-emerald-700">{feedback}</span>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      handleUpdate(
                        selected._id,
                        { adminNotes: notesDraft },
                        "Notes saved."
                      )
                    }
                    className="rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#132E54]"
                  >
                    Save Notes
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-end border-t border-slate-200 bg-[#F8FAFC] px-6 py-4">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleDelete(selected._id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
              >
                <Trash2 className="h-4 w-4" />
                <span>Delete Message</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
