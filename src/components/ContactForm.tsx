"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { contactSchema, type ContactFormInput } from "@/lib/validation";

type FieldErrors = Partial<Record<keyof ContactFormInput, string>>;

const initialContactState: ContactFormInput = {
  fullName: "",
  email: "",
  phoneNumber: "",
  subject: "",
  message: "",
  websiteTrap: "",
};

const inputClass =
  "mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#6D28D9] focus:outline-none";

export function ContactForm() {
  const [form, setForm] = useState<ContactFormInput>(initialContactState);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    const field = name as keyof ContactFormInput;
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting || isSubmitted) return;

    setServerError(null);

    const parsed = contactSchema.safeParse(form);
    if (!parsed.success) {
      const fieldErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof ContactFormInput | undefined;
        if (key && !fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }
      setErrors(fieldErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        errors?: FieldErrors;
      };

      if (!res.ok || !data.ok) {
        if (data.errors) setErrors(data.errors);
        setServerError(
          data.message ||
            "Your message could not be saved right now. Please contact us via phone or WhatsApp."
        );
        return;
      }

      setIsSubmitted(true);
    } catch {
      setServerError(
        "A network error occurred while sending your message. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="rounded-xl border border-emerald-200 bg-white p-8 text-center"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h2 className="mt-4 text-xl font-bold text-[#0B1F3A]">
          Message received
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Thank you for contacting YUR Academy. Our team will review your
          message and get back to you shortly.
        </p>
        <button
          type="button"
          onClick={() => {
            setForm(initialContactState);
            setIsSubmitted(false);
          }}
          className="mt-6 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-[#0B1F3A] transition-colors hover:bg-slate-50"
        >
          Send another message
        </button>
      </motion.div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
    >
      {/* Honeypot */}
      <div aria-hidden="true" className="hidden">
        <label htmlFor="contactWebsiteTrap">Leave this field empty</label>
        <input
          id="contactWebsiteTrap"
          name="websiteTrap"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.websiteTrap}
          onChange={handleChange}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contactFullName"
            className="block text-sm font-semibold text-[#0B1F3A]"
          >
            Full Name <span className="text-red-600">*</span>
          </label>
          <input
            id="contactFullName"
            name="fullName"
            type="text"
            required
            placeholder="Your full name"
            value={form.fullName}
            onChange={handleChange}
            aria-invalid={Boolean(errors.fullName)}
            className={inputClass}
          />
          {errors.fullName && (
            <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="contactEmail"
            className="block text-sm font-semibold text-[#0B1F3A]"
          >
            Email <span className="text-red-600">*</span>
          </label>
          <input
            id="contactEmail"
            name="email"
            type="email"
            required
            placeholder="you@example.com"
            value={form.email}
            onChange={handleChange}
            aria-invalid={Boolean(errors.email)}
            className={inputClass}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-red-600">{errors.email}</p>
          )}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contactPhone"
            className="block text-sm font-semibold text-[#0B1F3A]"
          >
            Phone Number <span className="text-red-600">*</span>
          </label>
          <input
            id="contactPhone"
            name="phoneNumber"
            type="tel"
            required
            placeholder="+91 9876543210"
            value={form.phoneNumber}
            onChange={handleChange}
            aria-invalid={Boolean(errors.phoneNumber)}
            className={inputClass}
          />
          {errors.phoneNumber && (
            <p className="mt-1 text-xs text-red-600">{errors.phoneNumber}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="contactSubject"
            className="block text-sm font-semibold text-[#0B1F3A]"
          >
            Subject <span className="text-red-600">*</span>
          </label>
          <input
            id="contactSubject"
            name="subject"
            type="text"
            required
            placeholder="Course inquiry, batch schedule, etc."
            value={form.subject}
            onChange={handleChange}
            aria-invalid={Boolean(errors.subject)}
            className={inputClass}
          />
          {errors.subject && (
            <p className="mt-1 text-xs text-red-600">{errors.subject}</p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="contactMessage"
          className="block text-sm font-semibold text-[#0B1F3A]"
        >
          Message <span className="text-red-600">*</span>
        </label>
        <textarea
          id="contactMessage"
          name="message"
          rows={5}
          required
          placeholder="Write your message here..."
          value={form.message}
          onChange={handleChange}
          aria-invalid={Boolean(errors.message)}
          className={inputClass}
        />
        {errors.message && (
          <p className="mt-1 text-xs text-red-600">{errors.message}</p>
        )}
      </div>

      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <div>
            <p className="font-semibold">Message could not be saved</p>
            <p className="mt-1">{serverError}</p>
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0B1F3A] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#132E54] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
        <span>{isSubmitting ? "Sending..." : "Send Message"}</span>
      </button>
    </form>
  );
}
