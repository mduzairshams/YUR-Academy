import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { productsList } from "@/data/products";
import { ProductCard } from "@/components/ProductCard";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Our Products",
  description:
    "Explore real-world applications and digital products designed and developed by YUR Academy instructors.",
};

export default function ProductsPage() {
  return (
    <>
      {/* Page Header */}
      <section className="border-b border-slate-200 bg-[#F8FAFC]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#6D28D9]">
            OUR PRODUCTS
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#0B1F3A] sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]">
            Built by Us. Used by Real People.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Explore the digital products designed and developed by our
            instructors. From learning platforms to productivity tools, we turn
            ideas into applications that solve real-world problems.
          </p>
          <p className="mt-4 border-l-2 border-[#6D28D9] pl-4 text-sm font-semibold text-[#0B1F3A]">
            We don&apos;t just teach technology. We build real-world products
            used by real people.
          </p>
        </div>
      </section>

      {/* Product Cards Grid */}
      <section className="border-b border-slate-200 bg-white py-14 sm:py-18">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="grid gap-8 md:grid-cols-2">
              {productsList.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Closing Section */}
      <section className="bg-[#F8FAFC]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-6 border-l-4 border-[#0B1F3A] pl-6 sm:flex-row sm:items-center">
              <div className="max-w-2xl">
                <h2 className="text-2xl font-bold tracking-tight text-[#0B1F3A] sm:text-3xl">
                  We Build. We Learn. We Teach.
                </h2>
                <p className="mt-2 text-base leading-relaxed text-slate-600">
                  Every product starts with an idea. At YUR Academy, we believe
                  the best way to learn technology is to build something
                  meaningful with it.
                </p>
              </div>
              <Link
                href="/courses/ai-web-development"
                className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#6D28D9] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#5B21B6]"
              >
                <span>Explore Our Course</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
