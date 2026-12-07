"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Archive,
  ArchiveRestore,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileText,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  Menu,
  Search,
  Settings,
  Trash2,
  Users,
  X,
  XCircle,
  Clock,
  AlertCircle,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import type { AuthenticatedAdmin } from "@/lib/admin-auth";
import { ContactMessagesPanel } from "@/components/admin/ContactMessagesPanel";

type ApplicationStatus = "New" | "Under Review" | "Accepted" | "Rejected";
type SidebarTab =
  | "overview"
  | "applications"
  | "archived"
  | "contacts"
  | "settings";

interface ApplicationRecord {
  _id: string;
  fullName: string;
  email: string;
  mobileNumber: string;
  whatsappNumber?: string;
  city?: string;
  state?: string;
  applyingAs?: string;
  organizationType?: string;
  organizationName?: string;
  courseSlug?: string;
  courseTitle?: string;
  preferredMode?: string;
  confirmSchedule?: boolean;
  confirmDuration?: boolean;
  consent?: boolean;
  status: ApplicationStatus;
  adminNotes: string;
  isArchived: boolean;
  submittedAt: string;
  [key: string]: unknown;
}

interface DashboardStats {
  totalApplications: number;
  totalRegisteredStudents: number;
  newCount: number;
  underReviewCount: number;
  acceptedCount: number;
  rejectedCount: number;
  archivedCount: number;
}

const STATUS_BADGE_STYLES: Record<ApplicationStatus, string> = {
  New: "border-indigo-200 bg-indigo-50 text-indigo-700",
  "Under Review": "border-amber-200 bg-amber-50 text-amber-800",
  Accepted: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Rejected: "border-red-200 bg-red-50 text-red-700",
};

const KNOWN_DISPLAY_KEYS = new Set([
  "_id",
  "__v",
  "fullName",
  "email",
  "mobileNumber",
  "whatsappNumber",
  "city",
  "state",
  "applyingAs",
  "organizationType",
  "organizationName",
  "courseSlug",
  "courseTitle",
  "preferredMode",
  "confirmSchedule",
  "confirmDuration",
  "consent",
  "status",
  "adminNotes",
  "isArchived",
  "archivedAt",
  "reviewedAt",
  "notificationEmailSentAt",
  "submittedAt",
  "createdAt",
  "updatedAt",
]);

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

function formatFieldLabel(key: string): string {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (c) => c.toUpperCase())
    .trim();
}

function formatFieldValue(val: unknown): string {
  if (val === true) return "Yes";
  if (val === false) return "No";
  if (val === null || val === undefined || val === "") return "—";
  return String(val);
}

export function AdminDashboard({ admin }: { admin: AuthenticatedAdmin }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<SidebarTab>("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalApplications: 0,
    totalRegisteredStudents: 0,
    newCount: 0,
    underReviewCount: 0,
    acceptedCount: 0,
    rejectedCount: 0,
    archivedCount: 0,
  });
  const [courses, setCourses] = useState<string[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  // Filters
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Selected application slide-over
  const [selectedApp, setSelectedApp] = useState<ApplicationRecord | null>(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [savingAction, setSavingAction] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  // Delete confirmation modal
  const [deleteTarget, setDeleteTarget] = useState<ApplicationRecord | null>(
    null
  );

  // Test email state in Settings
  const [testEmailState, setTestEmailState] = useState<{
    sending: boolean;
    message: string | null;
    isError: boolean;
  }>({ sending: false, message: null, isError: false });

  const [initialContactId, setInitialContactId] = useState<string | null>(null);

  const isArchivedView = activeTab === "archived";

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        archived: isArchivedView ? "true" : "false",
        sort: sortOrder,
        page: String(page),
        limit: activeTab === "overview" ? "6" : "10",
      });
      if (search.trim()) params.set("search", search.trim());
      if (courseFilter !== "all") params.set("course", courseFilter);
      if (statusFilter !== "all") params.set("status", statusFilter);

      const res = await fetch(`/api/admin/applications?${params.toString()}`, {
        cache: "no-store",
      });

      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }

      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        applications?: ApplicationRecord[];
        stats?: DashboardStats;
        courses?: string[];
        pagination?: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
        };
      };

      if (!res.ok || !data.ok) {
        setError(data.message || "Failed to load applications.");
        return;
      }

      setApplications(data.applications ?? []);
      if (data.stats) setStats(data.stats);
      if (data.courses) setCourses(data.courses);
      if (data.pagination) setPagination(data.pagination);
    } catch {
      setError("Network error while loading applications.");
    } finally {
      setLoading(false);
    }
  }, [
    activeTab,
    courseFilter,
    isArchivedView,
    page,
    router,
    search,
    sortOrder,
    statusFilter,
  ]);

  useEffect(() => {
    if (activeTab !== "settings" && activeTab !== "contacts") {
      fetchApplications();
    }
  }, [activeTab, fetchApplications]);

  // Support deep-linking from notification email (?applicationId=... or ?tab=contacts&contactId=...)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get("tab");
    const contactId = params.get("contactId");
    if (tabParam === "contacts") {
      setActiveTab("contacts");
      if (contactId) setInitialContactId(contactId);
      return;
    }

    const appId = params.get("applicationId");
    if (!appId) return;

    let cancelled = false;
    fetch(`/api/admin/applications/${encodeURIComponent(appId)}`, {
      cache: "no-store",
    })
      .then((r) => r.json())
      .then((data: { ok?: boolean; application?: ApplicationRecord }) => {
        if (!cancelled && data.ok && data.application) {
          setSelectedApp(data.application);
          setNotesDraft(data.application.adminNotes || "");
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  const openDetails = (app: ApplicationRecord) => {
    setSelectedApp(app);
    setNotesDraft(app.adminNotes || "");
    setActionMessage(null);
  };

  const handleUpdateApplication = async (
    id: string,
    payload: {
      status?: ApplicationStatus;
      adminNotes?: string;
      isArchived?: boolean;
    },
    successText: string
  ) => {
    setSavingAction(true);
    setActionMessage(null);
    try {
      const res = await fetch(`/api/admin/applications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        application?: ApplicationRecord;
      };
      if (!res.ok || !data.ok || !data.application) {
        setActionMessage(data.message || "Update failed.");
        return;
      }

      setSelectedApp((prev) =>
        prev && prev._id === id
          ? { ...prev, ...data.application, _id: id }
          : prev
      );
      setActionMessage(successText);
      await fetchApplications();

      if (payload.isArchived !== undefined) {
        setSelectedApp(null);
      }
    } catch {
      setActionMessage("Network error while updating application.");
    } finally {
      setSavingAction(false);
    }
  };

  const handlePermanentDelete = async () => {
    if (!deleteTarget) return;
    setSavingAction(true);
    try {
      const res = await fetch(`/api/admin/applications/${deleteTarget._id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setDeleteTarget(null);
        setSelectedApp(null);
        await fetchApplications();
      }
    } finally {
      setSavingAction(false);
    }
  };

  const handleSignOut = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  };

  const handleExportCsv = () => {
    window.location.href = `/api/admin/applications/export?archived=${
      isArchivedView ? "true" : "false"
    }`;
  };

  const switchTab = (tab: SidebarTab) => {
    setActiveTab(tab);
    setPage(1);
    setMobileNavOpen(false);
  };

  const navItems: {
    id: SidebarTab;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    {
      id: "applications",
      label: "Course Applications",
      icon: FileText,
      badge: stats.totalApplications,
    },
    {
      id: "archived",
      label: "Archived Applications",
      icon: Archive,
      badge: stats.archivedCount,
    },
    { id: "contacts", label: "Contact Messages", icon: Mail },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const totalForChart = Math.max(stats.totalApplications, 1);
  const chartBars: { label: string; count: number; color: string }[] = [
    { label: "New", count: stats.newCount, color: "bg-indigo-600" },
    {
      label: "Under Review",
      count: stats.underReviewCount,
      color: "bg-amber-500",
    },
    { label: "Accepted", count: stats.acceptedCount, color: "bg-emerald-600" },
    { label: "Rejected", count: stats.rejectedCount, color: "bg-red-500" },
  ];

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between bg-[#0B1F3A] text-white lg:flex">
        <div>
          <div className="flex items-center gap-3 border-b border-white/10 px-6 py-5">
            <Image
              src={siteConfig.logoPath}
              alt="YUR Academy"
              width={34}
              height={34}
              className="h-8 w-8 rounded-lg border border-white/15"
            />
            <div>
              <p className="text-sm font-bold text-white">{siteConfig.name}</p>
              <p className="text-[11px] text-slate-300">Admin Console</p>
            </div>
          </div>

          <nav className="space-y-1 px-3 py-5" aria-label="Admin sidebar">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchTab(item.id)}
                  className={`flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#6D28D9] text-white"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-semibold">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-white/10 p-4">
          <div className="mb-3 px-2">
            <p className="truncate text-xs font-semibold text-white">
              {admin.name}
            </p>
            <p className="truncate text-[11px] text-slate-400">{admin.email}</p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 flex w-64 flex-col justify-between bg-[#0B1F3A] text-white">
            <div>
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                <span className="text-sm font-bold">{siteConfig.name} Admin</span>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  aria-label="Close menu"
                  className="rounded-md p-1 text-slate-300 hover:bg-white/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="space-y-1 px-3 py-4">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => switchTab(item.id)}
                      className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium ${
                        active
                          ? "bg-[#6D28D9] text-white"
                          : "text-slate-300 hover:bg-white/10"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="border-t border-white/10 p-4">
              <button
                type="button"
                onClick={handleSignOut}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-300 hover:bg-white/10"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3.5 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open admin menu"
              className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-lg font-bold text-[#0B1F3A] sm:text-xl">
                {navItems.find((n) => n.id === activeTab)?.label}
              </h1>
            </div>
          </div>

          {(activeTab === "applications" || activeTab === "archived") && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1F3A] transition-colors hover:bg-slate-50 sm:text-sm"
            >
              <Download className="h-4 w-4" />
              <span>Export CSV</span>
            </button>
          )}
        </header>

        <div className="flex-1 p-4 sm:p-8">
          {error && (
            <div
              role="alert"
              className="mb-6 flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
            >
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* OVERVIEW TAB */}
          {activeTab === "overview" && (
            <div className="space-y-8">
              {/* Stat Cards */}
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {[
                  {
                    label: "Total Course Applications",
                    value: stats.totalApplications,
                    icon: FileText,
                    accent: "text-[#0B1F3A]",
                  },
                  {
                    label: "Total Registered Students",
                    value: stats.totalRegisteredStudents,
                    icon: Users,
                    accent: "text-[#6D28D9]",
                  },
                  {
                    label: "New Applications",
                    value: stats.newCount,
                    icon: Clock,
                    accent: "text-indigo-700",
                  },
                  {
                    label: "Reviewed Applications",
                    value: stats.underReviewCount,
                    icon: Eye,
                    accent: "text-amber-700",
                  },
                  {
                    label: "Accepted Applications",
                    value: stats.acceptedCount,
                    icon: CheckCircle2,
                    accent: "text-emerald-700",
                  },
                  {
                    label: "Rejected Applications",
                    value: stats.rejectedCount,
                    icon: XCircle,
                    accent: "text-red-700",
                  },
                ].map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div
                      key={stat.label}
                      className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          {stat.label}
                        </p>
                        <Icon className={`h-4 w-4 ${stat.accent}`} />
                      </div>
                      <p className={`mt-3 text-3xl font-bold ${stat.accent}`}>
                        {stat.value}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Status Visual Chart */}
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
                <h2 className="text-base font-bold text-[#0B1F3A]">
                  Application Status Breakdown
                </h2>
                <div className="mt-5 space-y-4">
                  {chartBars.map((bar) => {
                    const pct = Math.round((bar.count / totalForChart) * 100);
                    return (
                      <div key={bar.label}>
                        <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                          <span className="text-slate-700">{bar.label}</span>
                          <span className="text-slate-500">
                            {bar.count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${bar.color} transition-all duration-300`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recent Applications */}
              <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
                <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                  <h2 className="text-base font-bold text-[#0B1F3A]">
                    Recent Applications
                  </h2>
                  <button
                    type="button"
                    onClick={() => switchTab("applications")}
                    className="text-xs font-semibold text-[#6D28D9] hover:underline"
                  >
                    View All
                  </button>
                </div>

                {loading ? (
                  <div className="flex items-center justify-center py-12 text-slate-500">
                    <Loader2 className="h-5 w-5 animate-spin" />
                  </div>
                ) : applications.length === 0 ? (
                  <p className="px-6 py-10 text-center text-sm text-slate-500">
                    No applications submitted yet.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {applications.map((app) => (
                      <div
                        key={app._id}
                        className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 hover:bg-slate-50"
                      >
                        <div>
                          <p className="text-sm font-bold text-[#0B1F3A]">
                            {app.fullName}
                          </p>
                          <p className="text-xs text-slate-500">
                            {app.email} &middot; {formatDate(app.submittedAt)}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                              STATUS_BADGE_STYLES[app.status] ||
                              STATUS_BADGE_STYLES.New
                            }`}
                          >
                            {app.status}
                          </span>
                          <button
                            type="button"
                            onClick={() => openDetails(app)}
                            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-100"
                          >
                            View Details
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* COURSE APPLICATIONS / ARCHIVED TAB */}
          {(activeTab === "applications" || activeTab === "archived") && (
            <div className="space-y-5">
              {/* Filter Bar */}
              <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-12">
                <div className="relative lg:col-span-5">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    placeholder="Search by student name or email..."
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
                    aria-label="Filter by course"
                    value={courseFilter}
                    onChange={(e) => {
                      setCourseFilter(e.target.value);
                      setPage(1);
                    }}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#6D28D9] focus:outline-none"
                  >
                    <option value="all">All Courses</option>
                    {courses.map((c) => (
                      <option key={c} value="ai-web-development">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="lg:col-span-2">
                  <select
                    aria-label="Filter by status"
                    value={statusFilter}
                    onChange={(e) => {
                      setStatusFilter(e.target.value);
                      setPage(1);
                    }}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#6D28D9] focus:outline-none"
                  >
                    <option value="all">All Statuses</option>
                    <option value="New">New</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Accepted">Accepted</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>

                <div className="lg:col-span-2">
                  <select
                    aria-label="Sort order"
                    value={sortOrder}
                    onChange={(e) =>
                      setSortOrder(
                        e.target.value === "oldest" ? "oldest" : "newest"
                      )
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#6D28D9] focus:outline-none"
                  >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                  </select>
                </div>
              </div>

              {/* Applications Table */}
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                    <thead className="bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-5 py-3.5">Student Name</th>
                        <th className="px-5 py-3.5">Course Applied For</th>
                        <th className="px-5 py-3.5">Email Address</th>
                        <th className="px-5 py-3.5">Phone Number</th>
                        <th className="px-5 py-3.5">Application Date</th>
                        <th className="px-5 py-3.5">Status</th>
                        <th className="px-5 py-3.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {loading ? (
                        <tr>
                          <td
                            colSpan={7}
                            className="px-5 py-12 text-center text-slate-500"
                          >
                            <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                          </td>
                        </tr>
                      ) : applications.length === 0 ? (
                        <tr>
                          <td
                            colSpan={7}
                            className="px-5 py-12 text-center text-slate-500"
                          >
                            {isArchivedView
                              ? "No archived applications found."
                              : "No matching applications found."}
                          </td>
                        </tr>
                      ) : (
                        applications.map((app) => (
                          <tr
                            key={app._id}
                            onClick={() => openDetails(app)}
                            className="cursor-pointer transition-colors hover:bg-slate-50"
                          >
                            <td className="px-5 py-4 font-semibold text-[#0B1F3A]">
                              {app.fullName}
                            </td>
                            <td className="px-5 py-4 text-slate-600">
                              {app.courseTitle || "AI Web Development"}
                            </td>
                            <td className="px-5 py-4 text-slate-600">
                              {app.email}
                            </td>
                            <td className="px-5 py-4 font-mono text-xs text-slate-600">
                              {app.mobileNumber}
                            </td>
                            <td className="px-5 py-4 text-slate-600">
                              {formatDate(app.submittedAt)}
                            </td>
                            <td className="px-5 py-4">
                              <span
                                className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                                  STATUS_BADGE_STYLES[app.status] ||
                                  STATUS_BADGE_STYLES.New
                                }`}
                              >
                                {app.status}
                              </span>
                            </td>
                            <td
                              className="px-5 py-4 text-right"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                onClick={() => openDetails(app)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-100"
                              >
                                <Eye className="h-3.5 w-3.5" />
                                <span>View Details</span>
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between border-t border-slate-200 px-5 py-3.5 text-xs text-slate-600">
                  <span>
                    Showing {applications.length} of {pagination.total}{" "}
                    applications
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
            </div>
          )}

          {/* CONTACT MESSAGES TAB */}
          {activeTab === "contacts" && (
            <ContactMessagesPanel initialContactId={initialContactId} />
          )}

          {/* SETTINGS TAB */}
          {activeTab === "settings" && (
            <div className="max-w-2xl space-y-6">
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="text-base font-bold text-[#0B1F3A]">
                  Administrator Account
                </h2>
                <dl className="mt-4 divide-y divide-slate-100 text-sm">
                  <div className="flex justify-between py-2.5">
                    <dt className="text-slate-500">Name</dt>
                    <dd className="font-semibold text-[#0B1F3A]">{admin.name}</dd>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <dt className="text-slate-500">Email</dt>
                    <dd className="font-semibold text-[#0B1F3A]">{admin.email}</dd>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <dt className="text-slate-500">Role</dt>
                    <dd className="font-mono text-xs font-semibold uppercase text-[#6D28D9]">
                      {admin.role}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="text-base font-bold text-[#0B1F3A]">
                  Email Notification Test (Resend)
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Send a test email to your configured{" "}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
                    ADMIN_NOTIFICATION_EMAIL
                  </code>{" "}
                  address using Resend.
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={testEmailState.sending}
                    onClick={async () => {
                      setTestEmailState({
                        sending: true,
                        message: null,
                        isError: false,
                      });
                      try {
                        const res = await fetch("/api/admin/email-test", {
                          method: "POST",
                        });
                        const data = (await res.json()) as {
                          ok?: boolean;
                          message?: string;
                        };
                        setTestEmailState({
                          sending: false,
                          message:
                            data.message ||
                            (data.ok ? "Test email sent." : "Failed."),
                          isError: !res.ok || !data.ok,
                        });
                      } catch {
                        setTestEmailState({
                          sending: false,
                          message: "Network error sending test email.",
                          isError: true,
                        });
                      }
                    }}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#132E54] disabled:opacity-60"
                  >
                    {testEmailState.sending && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    )}
                    <span>
                      {testEmailState.sending
                        ? "Sending..."
                        : "Send Test Email"}
                    </span>
                  </button>
                  {testEmailState.message && (
                    <span
                      className={`text-xs font-medium ${
                        testEmailState.isError
                          ? "text-red-600"
                          : "text-emerald-700"
                      }`}
                    >
                      {testEmailState.message}
                    </span>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="text-base font-bold text-[#0B1F3A]">
                  Provisioning Additional Admins
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Public admin registration is disabled for security. Create or
                  update admin accounts directly on the server using:
                </p>
                <pre className="mt-3 overflow-x-auto rounded-lg bg-[#0B1F3A] p-4 font-mono text-xs text-slate-100">
                  node scripts/seed-admin.mjs --email admin@example.com --password &quot;StrongPass123&quot; --name &quot;Admin Name&quot;
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* STUDENT APPLICATION DETAILS SLIDE-OVER PANEL */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setSelectedApp(null)}
          />
          <div className="relative z-10 flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9]">
                  Application Details
                </p>
                <h2 className="text-lg font-bold text-[#0B1F3A]">
                  {selectedApp.fullName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                aria-label="Close details panel"
                className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto p-6">
              {/* Status & Submission Meta */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                <div>
                  <p className="text-xs text-slate-500">Submitted On</p>
                  <p className="text-sm font-semibold text-[#0B1F3A]">
                    {formatDate(selectedApp.submittedAt)}
                  </p>
                </div>
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                    STATUS_BADGE_STYLES[selectedApp.status] ||
                    STATUS_BADGE_STYLES.New
                  }`}
                >
                  {selectedApp.status}
                </span>
              </div>

              {/* Status Actions */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Update Status
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={savingAction}
                    onClick={() =>
                      handleUpdateApplication(
                        selectedApp._id,
                        { status: "Under Review" },
                        "Marked as Under Review."
                      )
                    }
                    className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50"
                  >
                    Mark as Reviewed
                  </button>
                  <button
                    type="button"
                    disabled={savingAction}
                    onClick={() =>
                      handleUpdateApplication(
                        selectedApp._id,
                        { status: "Accepted" },
                        "Application Accepted."
                      )
                    }
                    className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50"
                  >
                    Accept Application
                  </button>
                  <button
                    type="button"
                    disabled={savingAction}
                    onClick={() =>
                      handleUpdateApplication(
                        selectedApp._id,
                        { status: "Rejected" },
                        "Application Rejected."
                      )
                    }
                    className="rounded-lg border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                  >
                    Reject Application
                  </button>
                </div>
              </div>

              {/* Section A — Personal Info */}
              <div className="rounded-xl border border-slate-200 p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Personal Information
                </h3>
                <dl className="mt-3 divide-y divide-slate-100 text-sm">
                  {[
                    ["Full Name", selectedApp.fullName],
                    ["Email Address", selectedApp.email],
                    ["Mobile Number", selectedApp.mobileNumber],
                    ["WhatsApp Number", selectedApp.whatsappNumber],
                    ["City", selectedApp.city],
                    ["State", selectedApp.state],
                  ].map(([label, val]) => (
                    <div key={String(label)} className="flex justify-between gap-4 py-2">
                      <dt className="text-slate-500">{label}</dt>
                      <dd className="text-right font-medium text-[#0B1F3A]">
                        {formatFieldValue(val)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Section B & C — Applicant & Organization Info */}
              <div className="rounded-xl border border-slate-200 p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Applicant &amp; Organization
                </h3>
                <dl className="mt-3 divide-y divide-slate-100 text-sm">
                  {[
                    ["Applying As", selectedApp.applyingAs],
                    ["Organization Type", selectedApp.organizationType],
                    ["Organization Name", selectedApp.organizationName],
                  ].map(([label, val]) => (
                    <div key={String(label)} className="flex justify-between gap-4 py-2">
                      <dt className="text-slate-500">{label}</dt>
                      <dd className="text-right font-medium text-[#0B1F3A]">
                        {formatFieldValue(val)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Course & Confirmations */}
              <div className="rounded-xl border border-slate-200 p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Course &amp; Confirmations
                </h3>
                <dl className="mt-3 divide-y divide-slate-100 text-sm">
                  {[
                    ["Course", selectedApp.courseTitle || selectedApp.courseSlug],
                    ["Preferred Mode", selectedApp.preferredMode],
                    ["Understands Mon–Fri Schedule", selectedApp.confirmSchedule],
                    ["Understands 1.5hr Duration", selectedApp.confirmDuration],
                    ["Consent Given", selectedApp.consent],
                  ].map(([label, val]) => (
                    <div key={String(label)} className="flex justify-between gap-4 py-2">
                      <dt className="text-slate-500">{label}</dt>
                      <dd className="text-right font-medium text-[#0B1F3A]">
                        {formatFieldValue(val)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Dynamically Render Any Additional / Legacy Submitted Fields */}
              {(() => {
                const extraEntries = Object.entries(selectedApp).filter(
                  ([key, val]) =>
                    !KNOWN_DISPLAY_KEYS.has(key) &&
                    val !== undefined &&
                    val !== null &&
                    val !== ""
                );
                if (extraEntries.length === 0) return null;
                return (
                  <div className="rounded-xl border border-slate-200 p-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Additional Submitted Fields
                    </h3>
                    <dl className="mt-3 divide-y divide-slate-100 text-sm">
                      {extraEntries.map(([key, val]) => (
                        <div
                          key={key}
                          className="flex justify-between gap-4 py-2"
                        >
                          <dt className="text-slate-500">
                            {formatFieldLabel(key)}
                          </dt>
                          <dd className="max-w-[60%] text-right font-medium text-[#0B1F3A]">
                            {formatFieldValue(val)}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                );
              })()}

              {/* Internal Admin Notes */}
              <div className="rounded-xl border border-slate-200 p-4">
                <label
                  htmlFor="admin-notes"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
                >
                  Internal Admin Notes
                </label>
                <textarea
                  id="admin-notes"
                  rows={3}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="Add internal review notes..."
                  className="mt-2 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#6D28D9] focus:outline-none"
                />
                <div className="mt-2.5 flex items-center justify-between">
                  <span className="text-xs text-emerald-700">
                    {actionMessage}
                  </span>
                  <button
                    type="button"
                    disabled={savingAction}
                    onClick={() =>
                      handleUpdateApplication(
                        selectedApp._id,
                        { adminNotes: notesDraft },
                        "Notes saved."
                      )
                    }
                    className="rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#132E54] disabled:opacity-50"
                  >
                    Save Notes
                  </button>
                </div>
              </div>
            </div>

            {/* Footer Actions: Archive / Restore & Delete */}
            <div className="flex items-center justify-between border-t border-slate-200 bg-[#F8FAFC] px-6 py-4">
              <button
                type="button"
                disabled={savingAction}
                onClick={() =>
                  handleUpdateApplication(
                    selectedApp._id,
                    { isArchived: !selectedApp.isArchived },
                    selectedApp.isArchived
                      ? "Application restored."
                      : "Application archived."
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50 disabled:opacity-50"
              >
                {selectedApp.isArchived ? (
                  <>
                    <ArchiveRestore className="h-4 w-4" />
                    <span>Restore Application</span>
                  </>
                ) : (
                  <>
                    <Archive className="h-4 w-4" />
                    <span>Archive Application</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={savingAction}
                onClick={() => setDeleteTarget(selectedApp)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 px-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              Delete Application Permanently?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Are you sure you want to permanently delete the application from{" "}
              <span className="font-semibold text-[#0B1F3A]">
                {deleteTarget.fullName}
              </span>
              ? This cannot be undone. Consider archiving if you may need it
              later.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-[#0B1F3A] hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingAction}
                onClick={handlePermanentDelete}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {savingAction ? "Deleting..." : "Delete Permanently"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
