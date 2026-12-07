import type { Metadata } from "next";
import { Globe, Mail, MapPin, MessageSquare, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with YUR Academy by phone, WhatsApp, or our contact form.",
};

export default function ContactPage() {
  const primaryWhatsapp = siteConfig.contact.phones[0];

  return (
    <>
      <section className="border-b border-slate-200 bg-[#F8FAFC]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#6D28D9]">
            Contact Us
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#0B1F3A] sm:text-4xl">
            Get in Touch with {siteConfig.name}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Have questions about the AI Web Development program, schedule, or
            admissions? Reach out to our team directly.
          </p>
        </div>
      </section>

      <section className="bg-white py-14 sm:py-18">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Contact Details */}
          <div className="space-y-8 lg:col-span-5">
            <div>
              <h2 className="text-xl font-bold text-[#0B1F3A]">
                {siteConfig.name}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {siteConfig.tagline}
              </p>
            </div>

            <div className="space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Contact Numbers
              </h3>
              <ul className="space-y-3">
                {siteConfig.contact.phones.map((phone) => (
                  <li key={phone.raw} className="flex items-center gap-3">
                    <Phone className="h-4 w-4 shrink-0 text-[#6D28D9]" />
                    <a
                      href={`tel:${phone.raw}`}
                      className="text-sm font-semibold text-[#0B1F3A] transition-colors hover:text-[#6D28D9]"
                    >
                      {phone.display}
                    </a>
                  </li>
                ))}
              </ul>

              <div className="pt-2">
                <a
                  href={`https://wa.me/${primaryWhatsapp.whatsapp}?text=${encodeURIComponent(
                    "Hello YUR Academy, I would like to know more about the AI Web Development course."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#6D28D9] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5B21B6]"
                >
                  <MessageSquare className="h-4 w-4" />
                  <span>Chat on WhatsApp ({primaryWhatsapp.display})</span>
                </a>
              </div>
            </div>

            {/* Official Contact Details */}
            <div className="space-y-4 border-t border-slate-200 pt-6">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Official Details
              </h3>
              <dl className="space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#6D28D9]" />
                  <div>
                    <dt className="font-medium text-[#0B1F3A]">
                      Official Email Address
                    </dt>
                    <dd>
                      <a
                        href={`mailto:${siteConfig.contact.email}`}
                        className="text-slate-700 underline decoration-slate-300 underline-offset-4 transition-colors hover:text-[#6D28D9]"
                      >
                        {siteConfig.contact.email}
                      </a>
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Globe className="mt-0.5 h-4 w-4 shrink-0 text-[#6D28D9]" />
                  <div>
                    <dt className="font-medium text-[#0B1F3A]">Website</dt>
                    <dd>
                      <a
                        href={siteConfig.contact.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-slate-700 underline decoration-slate-300 underline-offset-4 transition-colors hover:text-[#6D28D9]"
                      >
                        {siteConfig.contact.website}
                      </a>
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#6D28D9]" />
                  <div>
                    <dt className="font-medium text-[#0B1F3A]">Location</dt>
                    <dd className="text-slate-600">
                      {siteConfig.contact.location}
                    </dd>
                  </div>
                </div>
              </dl>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
