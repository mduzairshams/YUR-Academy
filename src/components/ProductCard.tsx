"use client";

import { useState } from "react";
import { ArrowUpRight, Briefcase, Clock } from "lucide-react";
import { motion } from "framer-motion";
import type { ProductItem } from "@/data/products";

export function ProductCard({ product }: { product: ProductItem }) {
  const [iconError, setIconError] = useState(false);
  const isLive = product.status === "live" && Boolean(product.websiteUrl);

  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors duration-200 hover:border-slate-300 hover:shadow-[0_10px_28px_-12px_rgba(11,31,58,0.12)] sm:p-8"
    >
      <div>
        {/* Top Row: Favicon / Brand Icon + Name */}
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-[#F8FAFC] p-1.5">
            {product.iconPath && !iconError ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.iconPath}
                alt={`${product.name} icon`}
                width={36}
                height={36}
                onError={() => setIconError(true)}
                className="h-9 w-9 rounded-lg object-contain"
              />
            ) : (
              <div
                className="flex h-9 w-9 items-center justify-center rounded-lg text-white"
                style={{ backgroundColor: product.accentColor }}
                aria-hidden="true"
              >
                <Briefcase className="h-4 w-4" />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold tracking-tight text-[#0B1F3A]">
              {product.name}
            </h2>
            <p className="mt-1 text-sm font-medium text-[#6D28D9]">
              {product.tagline}
            </p>
          </div>
        </div>

        {/* Description */}
        <p className="mt-5 text-sm leading-relaxed text-slate-600 sm:text-base">
          {product.description}
        </p>

        {/* Developers */}
        <div className="mt-6 border-t border-slate-100 pt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {product.developers.length > 1 ? "Developers" : "Developer"}
          </p>
          <p className="mt-1 text-sm font-medium text-[#0B1F3A]">
            {product.developers.join(" \u00B7 ")}
          </p>
        </div>
      </div>

      {/* Action Footer */}
      <div className="mt-6 pt-2">
        {isLive ? (
          <a
            href={product.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B1F3A] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#132E54] sm:w-auto"
          >
            <span>Explore Product</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        ) : (
          <div
            aria-disabled="true"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-[#F8FAFC] px-4 py-2 text-sm font-semibold text-slate-500"
          >
            <Clock className="h-4 w-4 text-[#6D28D9]" />
            <span>Coming Soon</span>
          </div>
        )}
      </div>
    </motion.article>
  );
}
