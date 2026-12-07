import Link from "next/link";
import Image from "next/image";
import { Mail, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";

export function Footer() {
  const currentYear = 2026;

  return (
    <footer className="border-t border-slate-200 bg-[#0B1F3A] text-slate-200">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-3">
              <Image
                src={siteConfig.logoPath}
                alt="YUR Academy logo"
                width={36}
                height={36}
                className="h-9 w-9 rounded-lg border border-white/15"
              />
              <span className="text-lg font-bold tracking-tight text-white">
                {siteConfig.name}
              </span>
            </Link>
            <p className="mt-3 text-sm font-medium text-[#C4B5FD]">
              {siteConfig.tagline}
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-300">
              {siteConfig.description}
            </p>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Navigation
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/" className="transition-colors hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/courses" className="transition-colors hover:text-white">
                  Courses
                </Link>
              </li>
              <li>
                <Link href="/products" className="transition-colors hover:text-white">
                  Products
                </Link>
              </li>
              <li>
                <Link
                  href="/courses/ai-web-development"
                  className="transition-colors hover:text-white"
                >
                  AI Web Development
                </Link>
              </li>
              <li>
                <Link
                  href="/apply/ai-web-development"
                  className="transition-colors hover:text-white"
                >
                  Apply for Course
                </Link>
              </li>
              <li>
                <Link href="/team" className="transition-colors hover:text-white">
                  Our Team
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-white">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Social Column */}
          <div className="md:col-span-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Contact
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {siteConfig.contact.phones.map((phone) => (
                <li key={phone.raw}>
                  <a
                    href={`tel:${phone.raw}`}
                    className="inline-flex items-center gap-2 text-slate-200 transition-colors hover:text-white"
                  >
                    <Phone className="h-4 w-4 text-[#C4B5FD]" />
                    <span>{phone.display}</span>
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="inline-flex items-center gap-2 text-slate-200 transition-colors hover:text-white"
                >
                  <Mail className="h-4 w-4 text-[#C4B5FD]" />
                  <span>{siteConfig.contact.email}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>
            &copy; {currentYear} {siteConfig.name}. All rights reserved.
          </p>
          <p>{siteConfig.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
