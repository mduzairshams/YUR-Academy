import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calendar, Clock, Monitor } from "lucide-react";
import { aiWebDevCourse } from "@/data/course";
import { CourseAgenda } from "@/components/CourseAgenda";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "AI Web Development — 30-Day Training Program",
  description:
    "Explore the full 26-session curriculum for YUR Academy's AI Web Development program covering HTML, CSS, JavaScript, and practical AI tools.",
};

export default function AiWebDevelopmentPage() {
  const { details, aiTools, technologies } = aiWebDevCourse;

  return (
    <>
      {/* Course Hero Header */}
      <section className="border-b border-slate-200 bg-[#0B1F3A] text-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C4B5FD]">
              {aiWebDevCourse.subtitle}
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              {aiWebDevCourse.title}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-slate-200 sm:text-lg">
              {aiWebDevCourse.shortDescription}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/apply/ai-web-development"
                className="inline-flex items-center gap-2 rounded-lg bg-[#6D28D9] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#5B21B6]"
              >
                <span>Apply Now</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-lg border border-white/25 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                Ask a Question
              </Link>
            </div>
          </div>

          {/* Key Schedule Strip */}
          <dl className="mt-12 grid gap-6 border-t border-white/15 pt-8 sm:grid-cols-3">
            <div className="flex items-start gap-3">
              <Calendar className="mt-0.5 h-5 w-5 shrink-0 text-[#C4B5FD]" />
              <div>
                <dt className="text-xs uppercase tracking-wider text-slate-400">
                  Schedule
                </dt>
                <dd className="mt-1 text-sm font-semibold text-white">
                  {details.schedule} &middot; {details.totalSessions}
                </dd>
                <dd className="mt-0.5 text-xs text-slate-300">
                  {details.weekends}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#C4B5FD]" />
              <div>
                <dt className="text-xs uppercase tracking-wider text-slate-400">
                  Daily Duration
                </dt>
                <dd className="mt-1 text-sm font-semibold text-white">
                  {details.dailyDuration} per Session
                </dd>
                <dd className="mt-0.5 text-xs text-slate-300">
                  1 hr concepts + 30 min hands-on practice
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Monitor className="mt-0.5 h-5 w-5 shrink-0 text-[#C4B5FD]" />
              <div>
                <dt className="text-xs uppercase tracking-wider text-slate-400">
                  Format
                </dt>
                <dd className="mt-1 text-sm font-semibold text-white">
                  {details.format}
                </dd>
                <dd className="mt-0.5 text-xs text-slate-300">
                  Live instructor-led training
                </dd>
              </div>
            </div>
          </dl>
        </div>
      </section>

      {/* Curriculum Agenda */}
      <section className="border-b border-slate-200 bg-[#F8FAFC]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
          <CourseAgenda />
        </div>
      </section>

      {/* Technologies & AI Tools Summary */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <Reveal>
            <div className="grid gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <h2 className="text-2xl font-bold tracking-tight text-[#0B1F3A]">
                  Core Technologies
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Foundational web development skills built across Weeks 1–4.
                </p>
                <div className="mt-6 space-y-5">
                  {technologies.map((tech) => (
                    <div
                      key={tech.name}
                      className="border-l-2 border-[#6D28D9] pl-4"
                    >
                      <h3 className="text-base font-bold text-[#0B1F3A]">
                        {tech.name}
                      </h3>
                      <p className="mt-1 text-sm text-slate-600">
                        {tech.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-7">
                <h2 className="text-2xl font-bold tracking-tight text-[#0B1F3A]">
                  AI Tools Introduced (Week 5)
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Practical, introductory usage of modern AI tools to support
                  learning and productivity.
                </p>
                <div className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
                  {aiTools.map((tool) => (
                    <div key={tool.name} className="py-3.5">
                      <p className="text-sm font-bold text-[#0B1F3A]">
                        {tool.name}{" "}
                        <span className="font-medium text-[#6D28D9]">
                          — {tool.focus}
                        </span>
                      </p>
                      <p className="mt-1 text-sm text-slate-600">
                        {tool.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Bottom Application CTA */}
      <section className="bg-[#F8FAFC]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-14 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#0B1F3A]">
              Ready to Join the 30-Day Program?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Complete the application form and our team will reach out with the
              next steps.
            </p>
          </div>
          <Link
            href="/apply/ai-web-development"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#0B1F3A] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#132E54]"
          >
            <span>Proceed to Application</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
