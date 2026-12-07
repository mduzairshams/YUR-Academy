"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Calendar,
  Code2,
  Compass,
  GraduationCap,
  Layers,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { productsList } from "@/data/products";

const heroTaglines: Record<string, string> = {
  "yur-library": "Your Learning, All in One Place.",
  "meem-momentum": "Build Habits. Make Progress.",
  noor: "Your Work. Your Portfolio.",
  worktracky: "Workforce Management, Made Simple.",
};

const learningHighlights = [
  {
    icon: Code2,
    title: "Hands-on Learning",
    description: "Learn by doing.",
  },
  {
    icon: Compass,
    title: "Expert Mentorship",
    description: "Guidance from builders.",
  },
  {
    icon: Layers,
    title: "Real Projects",
    description: "Build real applications.",
  },
];

export function HeroSection() {
  const prefersReducedMotion = useReducedMotion();

  const fadeUp = (delay: number) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: 0.38,
            delay,
            ease: [0.22, 1, 0.36, 1] as const,
          },
        };

  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-transparent">
      <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Main Hero Content + Upcoming Course Mini Card */}
          <div className="min-w-0 lg:col-span-6">
            <motion.h1
              {...fadeUp(0)}
              className="text-[clamp(1.875rem,3.6vw,3rem)] font-bold leading-[1.12] tracking-tight text-white"
            >
              Learn Today.{" "}
              <span className="text-[#C4B5FD]">Build Tomorrow.</span>
            </motion.h1>

            <motion.p
              {...fadeUp(0.08)}
              className="mt-4 max-w-lg text-[clamp(0.975rem,1.2vw,1.125rem)] leading-relaxed text-slate-300"
            >
              Learn tech skills, work on real projects, and turn your ideas into
              reality.
            </motion.p>

            <motion.div
              {...fadeUp(0.14)}
              className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4"
            >
              <Link
                href="/courses"
                className="group inline-flex w-full items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-[#0B1F3A] transition-all duration-150 hover:-translate-y-0.5 hover:bg-slate-100 hover:shadow-lg active:translate-y-0 sm:w-auto"
              >
                <span>Explore Courses</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
              </Link>

              <Link
                href="/products"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition-all duration-150 hover:-translate-y-0.5 hover:border-white/45 hover:bg-white/15 active:translate-y-0 sm:w-auto"
              >
                <span>Our Products</span>
              </Link>
            </motion.div>

            <motion.p
              {...fadeUp(0.2)}
              className="mt-5 flex items-center gap-2 text-sm font-medium text-slate-300"
            >
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-[#C4B5FD]"
              />
              <span>Learn by Building. Grow by Creating.</span>
            </motion.p>

            {/* Upcoming Course Mini Card */}
            <motion.div
              {...fadeUp(0.25)}
              className="mt-7 rounded-xl border border-white/25 bg-white/[0.07] p-4 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.45),inset_0_1px_0_0_rgba(255,255,255,0.22)] backdrop-blur-xl transition-all duration-200 hover:border-white/35 sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#6D28D9]/30 text-[#C4B5FD]">
                    <GraduationCap className="h-4 w-4" />
                  </div>
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-[#C4B5FD]">
                    UPCOMING COURSE
                  </span>
                </div>
                <Link
                  href="/apply/ai-web-development"
                  className="rounded-full bg-[#0B1F3A] px-3 py-0.5 text-[11px] font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-[#132E54]"
                >
                  Join Now!
                </Link>
              </div>

              <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <h2 className="text-base font-bold text-white sm:text-lg">
                    AI Web Development
                  </h2>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-[#C4B5FD]" />
                      30 Days
                    </span>
                    <span aria-hidden="true">&middot;</span>
                    <span>Hands-on Learning</span>
                  </div>
                </div>

                <Link
                  href="/courses"
                  className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-white transition-colors hover:text-[#C4B5FD]"
                >
                  <span>Explore Course</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                </Link>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Compact Product Showcase */}
          <motion.div {...fadeUp(0.14)} className="min-w-0 lg:col-span-6">
            <div className="rounded-2xl border border-white/25 bg-white/[0.07] p-4 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.45),inset_0_1px_0_0_rgba(255,255,255,0.22)] backdrop-blur-xl sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-white/10 pb-4">
                <div>
                  <h2 className="text-base font-bold text-white sm:text-lg">
                    Built by Our Instructors
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-300 sm:text-sm">
                    Real products. Real users. Real-world experience.
                  </p>
                </div>
                <Link
                  href="/products"
                  className="group inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#C4B5FD] transition-colors hover:text-white"
                >
                  <span>View All Products</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                </Link>
              </div>

              {/* Four Compact Product Cards */}
              <div className="mt-4 grid grid-cols-1 gap-3 min-[360px]:grid-cols-2">
                {productsList.map((product) => {
                  const isLive =
                    product.status === "live" && Boolean(product.websiteUrl);
                  const shortTagline =
                    heroTaglines[product.id] ?? product.tagline;

                  const cardBody = (
                    <div className="flex h-full flex-col justify-between gap-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-[#F8FAFC] p-1">
                          {product.iconPath ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={product.iconPath}
                              alt={`${product.name} icon`}
                              width={28}
                              height={28}
                              className="h-7 w-7 rounded object-contain"
                            />
                          ) : (
                            <div
                              className="flex h-7 w-7 items-center justify-center rounded bg-[#475569] text-white"
                              aria-hidden="true"
                            >
                              <Briefcase className="h-3.5 w-3.5" />
                            </div>
                          )}
                        </div>

                        {isLive ? (
                          <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#6D28D9]" />
                        ) : (
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                            Coming Soon
                          </span>
                        )}
                      </div>

                      <div>
                        <h3 className="text-sm font-bold text-[#0B1F3A]">
                          {product.name}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          {shortTagline}
                        </p>
                      </div>
                    </div>
                  );

                  if (isLive) {
                    return (
                      <a
                        key={product.id}
                        href={product.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group rounded-xl border border-white/20 bg-white/95 p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
                      >
                        {cardBody}
                      </a>
                    );
                  }

                  return (
                    <div
                      key={product.id}
                      className="rounded-xl border border-white/15 bg-white/90 p-4 shadow-sm"
                    >
                      {cardBody}
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom Learning Highlights */}
        <motion.div
          {...fadeUp(0.28)}
          className="mt-10 grid grid-cols-1 gap-4 border-t border-white/15 pt-8 sm:grid-cols-3"
        >
          {learningHighlights.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-center gap-3 rounded-xl border border-white/25 bg-white/[0.07] px-4 py-3.5 shadow-[0_18px_40px_-15px_rgba(0,0,0,0.4),inset_0_1px_0_0_rgba(255,255,255,0.2)] backdrop-blur-xl transition-colors hover:border-white/35"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#6D28D9]/30 text-[#C4B5FD]">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-white">{item.title}</p>
                  <p className="text-xs text-slate-300">{item.description}</p>
                </div>
              </div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
