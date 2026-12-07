import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { aiWebDevCourse } from "@/data/course";
import { CourseBanner } from "@/components/CourseBanner";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Courses Offered",
  description:
    "Explore the AI Web Development 30-day online live training program offered by YUR Academy.",
};

export default function CoursesPage() {
  const { details, technologies, aiTools } = aiWebDevCourse;

  return (
    <>
      {/* Page Header */}
      <section className="border-b border-slate-200 bg-[#F8FAFC]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#6D28D9]">
            Courses Offered
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#0B1F3A] sm:text-4xl">
            {aiWebDevCourse.title}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            {aiWebDevCourse.subtitle} &middot; {details.format}
          </p>
        </div>
      </section>

      {/* Main Course Overview + Tilted Course Banner */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-12">
            {/* Left: Description, Schedule & Program Facts */}
            <div className="lg:col-span-7">
              <h2 className="text-xl font-bold text-[#0B1F3A]">
                Course Overview
              </h2>
              <div className="mt-4 space-y-4 text-base leading-relaxed text-slate-700">
                {aiWebDevCourse.fullDescription.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>

              {/* Daily Learning Structure */}
              <div className="mt-8 border-t border-slate-200 pt-8">
                <h3 className="text-lg font-bold text-[#0B1F3A]">
                  Daily Learning Structure
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  Each weekday session runs for {details.dailyDuration} and
                  follows a balanced format:
                </p>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {details.learningStructure.map((item) => (
                    <div
                      key={item.duration}
                      className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-4"
                    >
                      <p className="font-mono text-sm font-semibold text-[#6D28D9]">
                        {item.duration}
                      </p>
                      <p className="mt-1 text-sm font-medium text-[#0B1F3A]">
                        {item.activity}
                      </p>
                    </div>
                  ))}
                </div>
                <p className="mt-5 text-sm leading-relaxed text-slate-600">
                  {details.calendarNote}
                </p>
              </div>

              {/* Program Details */}
              <div className="mt-8 rounded-xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-7">
                <h3 className="text-lg font-bold text-[#0B1F3A]">
                  Program Details
                </h3>
                <dl className="mt-4 divide-y divide-slate-200 text-sm">
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-slate-600">Course Title</dt>
                    <dd className="text-right font-semibold text-[#0B1F3A]">
                      {aiWebDevCourse.title}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-slate-600">Program Duration</dt>
                    <dd className="text-right font-semibold text-[#0B1F3A]">
                      {details.programDuration} ({details.totalSessions})
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-slate-600">Format</dt>
                    <dd className="text-right font-semibold text-[#0B1F3A]">
                      {details.format}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-slate-600">Schedule</dt>
                    <dd className="text-right font-semibold text-[#0B1F3A]">
                      {details.schedule}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-slate-600">Daily Duration</dt>
                    <dd className="text-right font-semibold text-[#0B1F3A]">
                      {details.dailyDuration}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-slate-600">Weekends</dt>
                    <dd className="text-right font-semibold text-[#0B1F3A]">
                      Saturday and Sunday: Holidays
                    </dd>
                  </div>
                </dl>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/courses/ai-web-development"
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0B1F3A] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#132E54]"
                  >
                    <span>View Detailed 26-Session Agenda</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/apply/ai-web-development"
                    className="inline-flex items-center justify-center rounded-lg bg-[#6D28D9] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#5B21B6]"
                  >
                    Apply for This Course
                  </Link>
                </div>
              </div>
            </div>

            {/* Right: Tilted Course Banner */}
            <div className="lg:col-span-5 lg:sticky lg:top-24">
              <CourseBanner />
            </div>
          </div>
        </div>
      </section>

      {/* Technologies Covered */}
      <section className="border-b border-slate-200 bg-[#F8FAFC]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <Reveal>
            <h2 className="text-2xl font-bold tracking-tight text-[#0B1F3A]">
              Technologies Covered
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Core frontend web technologies taught from the ground up.
            </p>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {technologies.map((tech) => (
                <div
                  key={tech.name}
                  className="border-l-2 border-[#0B1F3A] bg-white p-6"
                >
                  <h3 className="text-lg font-bold text-[#0B1F3A]">
                    {tech.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {tech.description}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* AI Tools Covered */}
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <Reveal>
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight text-[#0B1F3A]">
                AI Tools Covered
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                The focus is introductory and practical usage — learning how to
                apply modern AI tools responsibly to support coding, research,
                and visual design.
              </p>
            </div>

            <div className="mt-8 divide-y divide-slate-200 border-y border-slate-200">
              {aiTools.map((tool) => (
                <div
                  key={tool.name}
                  className="grid gap-2 py-5 sm:grid-cols-12 sm:items-baseline sm:gap-6"
                >
                  <div className="sm:col-span-3">
                    <h3 className="text-base font-bold text-[#0B1F3A]">
                      {tool.name}
                    </h3>
                  </div>
                  <div className="sm:col-span-4">
                    <p className="text-sm font-medium text-[#6D28D9]">
                      {tool.focus}
                    </p>
                  </div>
                  <div className="sm:col-span-5">
                    <p className="text-sm leading-relaxed text-slate-600">
                      {tool.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
