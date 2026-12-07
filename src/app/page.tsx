import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { HeroSection } from "@/components/HeroSection";
import { SpaceHorizonBackground } from "@/components/SpaceHorizonBackground";
import { Reveal } from "@/components/Reveal";
import { aiWebDevCourse } from "@/data/course";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `${siteConfig.name} — ${siteConfig.tagline}`,
  description:
    "Practical learning for a future driven by technology. Explore YUR Academy's 30-day AI Web Development training program.",
};

const learningPrinciples = [
  {
    step: "01",
    title: "Learn",
    description: "Understand concepts through structured instruction.",
  },
  {
    step: "02",
    title: "Practice",
    description: "Apply knowledge through guided exercises.",
  },
  {
    step: "03",
    title: "Build",
    description: "Develop practical projects.",
  },
  {
    step: "04",
    title: "Evolve",
    description: "Improve through feedback and continuous learning.",
  },
];

export default function HomePage() {
  return (
    <div className="relative isolate">
      <SpaceHorizonBackground />
      <div className="relative z-10">
        <HeroSection />

        {/* About YUR Academy */}
        <section className="border-b border-white/10 bg-transparent">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <Reveal>
              <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
                <div className="lg:col-span-5">
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#C4B5FD]">
                    About YUR Academy
                  </p>
                  <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    Structured education built around real implementation.
                  </h2>
                </div>
                <div className="lg:col-span-7">
                  <p className="text-base leading-relaxed text-slate-300 sm:text-lg">
                    At YUR Academy, we believe that learning becomes meaningful
                    when knowledge is put into practice. Our approach combines
                    structured technical education, practical implementation,
                    and modern tools to help learners develop skills they can
                    actually use.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Learning Approach — Editorial numbered layout (no generic cards) */}
        <section className="border-b border-white/10 bg-transparent">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <Reveal>
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#C4B5FD]">
                  Learning Approach
                </p>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Four principles that guide every session.
                </h2>
              </div>

              <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                {learningPrinciples.map((item) => (
                  <div
                    key={item.step}
                    className="border-t-2 border-white/25 pt-5"
                  >
                    <span className="font-mono text-sm font-semibold text-[#C4B5FD]">
                      {item.step}
                    </span>
                    <h3 className="mt-2 text-xl font-bold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* Featured Course */}
        <section className="border-b border-white/10 bg-transparent">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <Reveal>
              <div className="overflow-hidden rounded-2xl border border-white/25 bg-white/[0.07] shadow-[0_24px_60px_-15px_rgba(0,0,0,0.45),inset_0_1px_0_0_rgba(255,255,255,0.22)] backdrop-blur-xl">
                <div className="grid lg:grid-cols-12">
                  <div className="p-8 sm:p-10 lg:col-span-7">
                    <p className="text-xs font-semibold uppercase tracking-widest text-[#C4B5FD]">
                      Featured Course
                    </p>
                    <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                      {aiWebDevCourse.title} — {aiWebDevCourse.subtitle}
                    </h2>
                    <p className="mt-4 text-base leading-relaxed text-slate-300">
                      {aiWebDevCourse.shortDescription}
                    </p>

                    <div className="mt-8 flex flex-wrap items-center gap-4">
                      <Link
                        href="/courses/ai-web-development"
                        className="inline-flex items-center gap-2 rounded-lg bg-[#6D28D9] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#7C3AED]"
                      >
                        <span>Explore Course</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                      <Link
                        href="/apply/ai-web-development"
                        className="inline-flex items-center justify-center rounded-lg border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-white/15"
                      >
                        Apply Now
                      </Link>
                    </div>
                  </div>

                  <div className="border-t border-white/15 bg-[#0B1F3A]/55 p-8 text-white sm:p-10 lg:col-span-5 lg:border-l lg:border-t-0">
                    <h3 className="text-sm font-semibold uppercase tracking-wider text-[#C4B5FD]">
                      What You Will Cover
                    </h3>
                    <ul className="mt-5 space-y-3">
                      {aiWebDevCourse.highlights.map((highlight) => (
                        <li
                          key={highlight}
                          className="flex items-start gap-3 text-sm text-slate-100"
                        >
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C4B5FD]" />
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="bg-transparent">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <Reveal>
              <div className="flex flex-col items-start justify-between gap-6 border-l-4 border-[#C4B5FD] pl-6 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    Your Learning Journey Starts Here.
                  </h2>
                  <p className="mt-2 text-base text-slate-300">
                    Review the full 26-session curriculum and apply for the
                    upcoming cohort.
                  </p>
                </div>
                <Link
                  href="/courses/ai-web-development"
                  className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-[#0B1F3A] transition-colors duration-150 hover:bg-slate-100"
                >
                  <span>Explore Our Course</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      </div>
    </div>
  );
}
