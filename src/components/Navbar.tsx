"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { siteConfig } from "@/config/site";

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header
      className={`pointer-events-none sticky top-0 z-50 px-3 transition-all duration-300 sm:px-6 ${
        scrolled ? "pt-2 sm:pt-2.5" : "pt-3 sm:pt-4"
      }`}
    >
      <div
        className={`pointer-events-auto mx-auto max-w-6xl rounded-2xl border border-slate-200/90 backdrop-blur-md transition-all duration-300 ${
          scrolled
            ? "bg-white/95 shadow-[0_12px_34px_-12px_rgba(11,31,58,0.2)]"
            : "bg-white/90 shadow-[0_8px_28px_-12px_rgba(11,31,58,0.14)]"
        }`}
      >
        <nav
          aria-label="Main navigation"
          className={`flex items-center justify-between px-4 transition-all duration-300 sm:px-6 ${
            scrolled ? "h-14" : "h-16"
          }`}
        >
          <Link
            href="/"
            className="flex items-center gap-3 rounded-md py-1 pr-2 transition-opacity hover:opacity-90"
          >
            <Image
              src={siteConfig.logoPath}
              alt="YUR Academy logo"
              width={36}
              height={36}
              className={`shrink-0 rounded-lg transition-all duration-300 ${
                scrolled ? "h-8 w-8" : "h-9 w-9"
              }`}
              priority
            />
            <span className="text-lg font-bold tracking-tight text-[#0B1F3A]">
              {siteConfig.name}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-1 md:flex">
            {siteConfig.navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-150 ${
                    active
                      ? "bg-[#F5F3FF] text-[#6D28D9]"
                      : "text-slate-700 hover:bg-slate-100/80 hover:text-[#0B1F3A]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/apply/ai-web-development"
              className="ml-3 inline-flex items-center justify-center rounded-xl bg-[#0B1F3A] px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#132E54] active:scale-[0.99]"
            >
              Apply Now
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition-colors hover:bg-slate-50 hover:text-[#0B1F3A] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </nav>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              id="mobile-navigation"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-slate-200/80 md:hidden"
            >
              <div className="flex flex-col gap-1 px-4 py-4">
                {siteConfig.navLinks.map((link) => {
                  const active = isActive(link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`rounded-xl px-3 py-2.5 text-base font-medium transition-colors ${
                        active
                          ? "bg-[#F5F3FF] text-[#6D28D9]"
                          : "text-slate-700 hover:bg-slate-50 hover:text-[#0B1F3A]"
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
                <Link
                  href="/apply/ai-web-development"
                  className="mt-2 inline-flex items-center justify-center rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-base font-semibold text-white transition-colors hover:bg-[#132E54]"
                >
                  Apply Now
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
