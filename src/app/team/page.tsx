import type { Metadata } from "next";
import Image from "next/image";
import { User, ExternalLink } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Meet Our Team",
  description:
    "Meet the people behind YUR Academy: Mohammed Uzair Shams, Shaik Yasar Ahmed, and Abdul Rayyan.",
};

export default function TeamPage() {
  return (
    <>
      <section className="border-b border-slate-200 bg-[#F8FAFC]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#6D28D9]">
            Our Team
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#0B1F3A] sm:text-4xl">
            The People Behind YUR Academy
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Built on ideas, driven by innovation, and powered by a passion for
            creating opportunities through technology.
          </p>
        </div>
      </section>

      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="grid gap-8 md:grid-cols-3">
              {siteConfig.team.map((member) => (
                <article
                  key={member.id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-1 hover:border-slate-300 hover:shadow-[0_12px_28px_-14px_rgba(11,31,58,0.16)]"
                >
                  {/* Compact, consistent portrait frame */}
                  <div className="flex justify-center border-b border-slate-100 bg-[#F8FAFC] px-6 pt-7 pb-5">
                    <div className="relative h-44 w-36 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
                      {member.imageUrl ? (
                        <Image
                          src={member.imageUrl}
                          alt={member.name}
                          fill
                          sizes="144px"
                          className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-slate-400">
                          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0B1F3A]">
                            <User className="h-5 w-5" />
                          </div>
                          <span className="text-[11px] font-medium text-slate-500">
                            Photo
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <h2 className="text-xl font-bold text-[#0B1F3A]">
                      {member.name}
                    </h2>
                    <p className="mt-1 text-sm font-medium text-[#6D28D9]">
                      {member.role}
                    </p>
                    <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-600">
                      {member.bio}
                    </p>

                    {member.linkedinUrl ? (
                      <div className="mt-6 border-t border-slate-100 pt-4">
                        <a
                          href={member.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1F3A] transition-colors hover:text-[#6D28D9]"
                        >
                          <span>LinkedIn Profile</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
