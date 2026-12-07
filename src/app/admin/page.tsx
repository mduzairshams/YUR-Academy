import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { getAuthenticatedAdmin } from "@/lib/admin-auth";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

async function AdminGate() {
  const auth = await getAuthenticatedAdmin();

  if (auth.status === "unauthenticated") {
    redirect("/admin/login");
  }

  if (auth.status !== "ok") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-[#0B1F3A]">
            Unauthorized Access
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Your account does not have administrator permissions to view this
            dashboard.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center justify-center rounded-lg bg-[#0B1F3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#132E54]"
          >
            Return to Homepage
          </Link>
        </div>
      </div>
    );
  }

  return <AdminDashboard admin={auth.admin} />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-sm text-slate-500">
          Loading admin console...
        </div>
      }
    >
      <AdminGate />
    </Suspense>
  );
}
