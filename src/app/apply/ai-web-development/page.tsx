import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ApplicationForm } from "@/components/ApplicationForm";

export const metadata: Metadata = {
  title: "Apply — AI Web Development",
  description:
    "Submit your application for YUR Academy's 30-day AI Web Development online live training program.",
};

export default function ApplyAiWebDevPage() {
  return (
    <>
      <section className="border-b border-slate-200 bg-[#F8FAFC]">
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
          <Link
            href="/courses/ai-web-development"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-[#0B1F3A]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Course Details</span>
          </Link>
          <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-[#6D28D9]">
            Course Application
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0B1F3A] sm:text-4xl">
            AI Web Development — 30-Day Training Program
          </h1>
          <p className="mt-3 text-base text-slate-600">
            Complete the application form below. Our team will review your
            details and reach out with the upcoming batch schedule and next
            steps.
          </p>
        </div>
      </section>

      <section className="bg-[#F8FAFC] py-10 sm:py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <ApplicationForm />
        </div>
      </section>
    </>
  );
}
