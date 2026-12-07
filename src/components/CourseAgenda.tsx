"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { aiWebDevCourse } from "@/data/course";

export function CourseAgenda() {
  const [openWeeks, setOpenWeeks] = useState<Record<string, boolean>>({
    "week-1": true,
  });

  const allExpanded = aiWebDevCourse.agenda.every((w) => openWeeks[w.id]);

  const toggleWeek = (id: string) => {
    setOpenWeeks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleAll = () => {
    const nextState = !allExpanded;
    const updated: Record<string, boolean> = {};
    for (const week of aiWebDevCourse.agenda) {
      updated[week.id] = nextState;
    }
    setOpenWeeks(updated);
  };

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#6D28D9]">
            30-Day Curriculum
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0B1F3A] sm:text-3xl">
            Detailed 26-Session Course Agenda
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            26 live weekday sessions (Monday to Friday), with Saturday and
            Sunday as holidays.
          </p>
        </div>

        <button
          type="button"
          onClick={toggleAll}
          className="self-start rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0B1F3A] transition-colors hover:bg-slate-50 sm:self-auto"
        >
          {allExpanded ? "Collapse All Weeks" : "Expand All Weeks"}
        </button>
      </div>

      {/* Weekly Expandable Sections */}
      <div className="mt-8 space-y-4">
        {aiWebDevCourse.agenda.map((week) => {
          const isOpen = Boolean(openWeeks[week.id]);
          const firstDay = week.sessions[0]?.day;
          const lastDay = week.sessions[week.sessions.length - 1]?.day;

          return (
            <div
              key={week.id}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <button
                type="button"
                onClick={() => toggleWeek(week.id)}
                aria-expanded={isOpen}
                aria-controls={`${week.id}-panel`}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50 sm:px-6 sm:py-5"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#6D28D9]">
                      {week.label} &middot; Days {firstDay}–{lastDay}
                    </span>
                  </div>
                  <h3 className="mt-1 text-lg font-bold text-[#0B1F3A]">
                    {week.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">{week.summary}</p>
                </div>

                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-slate-500 transition-transform duration-200 ${
                    isOpen ? "rotate-180 text-[#6D28D9]" : ""
                  }`}
                />
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={`${week.id}-panel`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden border-t border-slate-200"
                  >
                    <ul className="divide-y divide-slate-100 bg-[#F8FAFC]/60">
                      {week.sessions.map((session) => (
                        <li
                          key={session.day}
                          className="grid gap-2 px-5 py-4 sm:grid-cols-12 sm:items-baseline sm:gap-6 sm:px-6"
                        >
                          <div className="sm:col-span-2">
                            <span className="font-mono text-xs font-semibold text-[#0B1F3A]">
                              Day {session.day}
                            </span>
                          </div>
                          <div className="sm:col-span-4">
                            <p className="text-sm font-semibold text-[#0B1F3A]">
                              {session.title}
                            </p>
                          </div>
                          <div className="sm:col-span-6">
                            <p className="text-sm leading-relaxed text-slate-600">
                              {session.topics}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}

        {/* Final Session — Day 26 */}
        <div className="rounded-xl border border-[#0B1F3A]/20 bg-[#0B1F3A] p-6 text-white sm:p-7">
          <div className="grid gap-3 sm:grid-cols-12 sm:items-baseline sm:gap-6">
            <div className="sm:col-span-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#C4B5FD]">
                Day {aiWebDevCourse.finalSession.day}
              </span>
            </div>
            <div className="sm:col-span-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                {aiWebDevCourse.finalSession.label}
              </p>
              <h3 className="mt-1 text-lg font-bold text-white">
                {aiWebDevCourse.finalSession.title}
              </h3>
            </div>
            <div className="sm:col-span-6">
              <p className="text-sm leading-relaxed text-slate-200">
                {aiWebDevCourse.finalSession.topics}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
