"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import {
  applicationSchema,
  applyingAsOptions,
  organizationLabelMap,
  organizationTypeOptions,
  type ApplicationFormInput,
} from "@/lib/validation";
import { siteConfig } from "@/config/site";

type FieldErrors = Partial<Record<keyof ApplicationFormInput, string>>;

const initialFormState: ApplicationFormInput = {
  fullName: "",
  email: "",
  mobileNumber: "",
  sameAsMobile: true,
  whatsappNumber: "",
  city: "",
  state: "",
  applyingAs: "College Student",
  organizationType: "College",
  organizationName: "",
  courseSlug: "ai-web-development",
  preferredMode: "Online",
  confirmSchedule: false,
  confirmDuration: false,
  consent: false,
  websiteTrap: "",
};

const inputBaseClass =
  "mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#6D28D9] focus:outline-none";

const labelClass = "block text-sm font-semibold text-[#0B1F3A]";

export function ApplicationForm() {
  const [form, setForm] = useState<ApplicationFormInput>(initialFormState);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const orgLabel = organizationLabelMap[form.organizationType];
  const isOrgRequired = form.organizationType !== "Other";

  const clearFieldError = (field: keyof ApplicationFormInput) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleTextChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    const field = name as keyof ApplicationFormInput;

    if (field === "organizationType") {
      const nextOrgType = value as ApplicationFormInput["organizationType"];
      setForm((prev) => ({
        ...prev,
        organizationType: nextOrgType,
        organizationName: "", // Clear previous conditional value on type change
      }));
      clearFieldError("organizationType");
      clearFieldError("organizationName");
      return;
    }

    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === "mobileNumber" && prev.sameAsMobile) {
        next.whatsappNumber = value;
      }
      return next;
    });
    clearFieldError(field);
    if (field === "mobileNumber" && form.sameAsMobile) {
      clearFieldError("whatsappNumber");
    }
  };

  const handleCheckboxChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    const field = name as keyof ApplicationFormInput;

    if (field === "sameAsMobile") {
      setForm((prev) => ({
        ...prev,
        sameAsMobile: checked,
        whatsappNumber: checked ? prev.mobileNumber : "",
      }));
      clearFieldError("whatsappNumber");
      return;
    }

    setForm((prev) => ({ ...prev, [field]: checked }));
    clearFieldError(field);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting || isSubmitted) return;

    setServerError(null);

    const payload: ApplicationFormInput = {
      ...form,
      whatsappNumber: form.sameAsMobile ? form.mobileNumber : form.whatsappNumber,
    };

    const parsed = applicationSchema.safeParse(payload);
    if (!parsed.success) {
      const fieldErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof ApplicationFormInput | undefined;
        if (key && !fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }
      setErrors(fieldErrors);
      const firstErrorKey = Object.keys(fieldErrors)[0];
      if (firstErrorKey) {
        const el = document.querySelector<HTMLElement>(
          `[name="${firstErrorKey}"]`
        );
        el?.focus();
      }
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/applications", {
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
        if (data.errors) {
          setErrors(data.errors);
        }
        setServerError(
          data.message ||
            "We could not save your application right now. Please try again or contact us directly."
        );
        return;
      }

      setIsSubmitted(true);
    } catch {
      setServerError(
        "A network error occurred while submitting your application. Please try again."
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
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-xl border border-emerald-200 bg-white p-8 text-center sm:p-12"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h2 className="mt-5 text-2xl font-bold text-[#0B1F3A]">
          Your application has been received!
        </h2>
        <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-slate-600">
          Thank you for your interest in YUR Academy. Our team will get in touch
          with you regarding the next steps.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            href="/courses/ai-web-development"
            className="rounded-lg bg-[#0B1F3A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#132E54]"
          >
            Back to Course Details
          </Link>
          <Link
            href="/"
            className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-[#0B1F3A] transition-colors hover:bg-slate-50"
          >
            Return Home
          </Link>
        </div>
      </motion.div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-10 rounded-xl border border-slate-200 bg-white p-6 sm:p-10"
    >
      {/* Honeypot spam trap — hidden from real users */}
      <div aria-hidden="true" className="hidden">
        <label htmlFor="websiteTrap">Leave this field empty</label>
        <input
          id="websiteTrap"
          name="websiteTrap"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.websiteTrap}
          onChange={handleTextChange}
        />
      </div>

      {/* Section A — Personal Information */}
      <fieldset className="space-y-5">
        <legend className="border-b border-slate-200 pb-3 text-lg font-bold text-[#0B1F3A] w-full">
          Section A — Personal Information
        </legend>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="fullName" className={labelClass}>
              Full Name <span className="text-red-600">*</span>
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              required
              autoComplete="name"
              placeholder="Enter your full name"
              value={form.fullName}
              onChange={handleTextChange}
              aria-invalid={Boolean(errors.fullName)}
              className={inputBaseClass}
            />
            {errors.fullName && (
              <p className="mt-1.5 text-xs text-red-600">{errors.fullName}</p>
            )}
          </div>

          <div>
            <label htmlFor="email" className={labelClass}>
              Email Address <span className="text-red-600">*</span>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleTextChange}
              aria-invalid={Boolean(errors.email)}
              className={inputBaseClass}
            />
            {errors.email && (
              <p className="mt-1.5 text-xs text-red-600">{errors.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="mobileNumber" className={labelClass}>
              Mobile Number <span className="text-red-600">*</span>
            </label>
            <input
              id="mobileNumber"
              name="mobileNumber"
              type="tel"
              required
              autoComplete="tel"
              placeholder="+91 9876543210"
              value={form.mobileNumber}
              onChange={handleTextChange}
              aria-invalid={Boolean(errors.mobileNumber)}
              className={inputBaseClass}
            />
            {errors.mobileNumber && (
              <p className="mt-1.5 text-xs text-red-600">
                {errors.mobileNumber}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="whatsappNumber" className={labelClass}>
                WhatsApp Number <span className="text-red-600">*</span>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-600">
                <input
                  type="checkbox"
                  name="sameAsMobile"
                  checked={form.sameAsMobile}
                  onChange={handleCheckboxChange}
                  className="h-3.5 w-3.5 rounded border-slate-300 text-[#6D28D9] focus:ring-[#6D28D9]"
                />
                <span>Same as mobile number</span>
              </label>
            </div>
            <input
              id="whatsappNumber"
              name="whatsappNumber"
              type="tel"
              required
              disabled={form.sameAsMobile}
              placeholder="+91 9876543210"
              value={form.sameAsMobile ? form.mobileNumber : form.whatsappNumber}
              onChange={handleTextChange}
              aria-invalid={Boolean(errors.whatsappNumber)}
              className={`${inputBaseClass} disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500`}
            />
            {errors.whatsappNumber && (
              <p className="mt-1.5 text-xs text-red-600">
                {errors.whatsappNumber}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="city" className={labelClass}>
              City <span className="text-red-600">*</span>
            </label>
            <input
              id="city"
              name="city"
              type="text"
              required
              placeholder="e.g. Hyderabad"
              value={form.city}
              onChange={handleTextChange}
              aria-invalid={Boolean(errors.city)}
              className={inputBaseClass}
            />
            {errors.city && (
              <p className="mt-1.5 text-xs text-red-600">{errors.city}</p>
            )}
          </div>

          <div>
            <label htmlFor="state" className={labelClass}>
              State <span className="text-red-600">*</span>
            </label>
            <input
              id="state"
              name="state"
              type="text"
              required
              placeholder="e.g. Telangana"
              value={form.state}
              onChange={handleTextChange}
              aria-invalid={Boolean(errors.state)}
              className={inputBaseClass}
            />
            {errors.state && (
              <p className="mt-1.5 text-xs text-red-600">{errors.state}</p>
            )}
          </div>
        </div>
      </fieldset>

      {/* Section B — Applicant Information */}
      <fieldset className="space-y-4">
        <legend className="w-full border-b border-slate-200 pb-3 text-lg font-bold text-[#0B1F3A]">
          Section B — Applicant Information
        </legend>

        <div>
          <label htmlFor="applyingAs" className={labelClass}>
            I am applying as <span className="text-red-600">*</span>
          </label>
          <select
            id="applyingAs"
            name="applyingAs"
            value={form.applyingAs}
            onChange={handleTextChange}
            aria-invalid={Boolean(errors.applyingAs)}
            className={inputBaseClass}
          >
            {applyingAsOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {errors.applyingAs && (
            <p className="mt-1.5 text-xs text-red-600">{errors.applyingAs}</p>
          )}
        </div>
      </fieldset>

      {/* Section C — Organization Information */}
      <fieldset className="space-y-4">
        <legend className="w-full border-b border-slate-200 pb-3 text-lg font-bold text-[#0B1F3A]">
          Section C — Organization Information
        </legend>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="organizationType" className={labelClass}>
              Organization Type <span className="text-red-600">*</span>
            </label>
            <select
              id="organizationType"
              name="organizationType"
              value={form.organizationType}
              onChange={handleTextChange}
              aria-invalid={Boolean(errors.organizationType)}
              className={inputBaseClass}
            >
              {organizationTypeOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            {errors.organizationType && (
              <p className="mt-1.5 text-xs text-red-600">
                {errors.organizationType}
              </p>
            )}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={form.organizationType}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
            >
              <label htmlFor="organizationName" className={labelClass}>
                {orgLabel}{" "}
                {isOrgRequired && <span className="text-red-600">*</span>}
              </label>
              <input
                id="organizationName"
                name="organizationName"
                type="text"
                required={isOrgRequired}
                placeholder={`Enter ${orgLabel.toLowerCase()}`}
                value={form.organizationName}
                onChange={handleTextChange}
                aria-invalid={Boolean(errors.organizationName)}
                className={inputBaseClass}
              />
              {errors.organizationName && (
                <p className="mt-1.5 text-xs text-red-600">
                  {errors.organizationName}
                </p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </fieldset>

      {/* Section D — Course Details */}
      <fieldset className="space-y-4">
        <legend className="w-full border-b border-slate-200 pb-3 text-lg font-bold text-[#0B1F3A]">
          Section D — Course Details
        </legend>

        <div className="grid gap-4 rounded-lg border border-slate-200 bg-[#F8FAFC] p-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Selected Course
            </p>
            <p className="mt-1 text-sm font-bold text-[#0B1F3A]">
              AI Web Development — 30-Day Training Program
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Preferred Learning Mode
            </p>
            <p className="mt-1 text-sm font-bold text-[#0B1F3A]">Online</p>
          </div>
        </div>

        <div className="space-y-3 pt-1">
          <div>
            <label className="flex cursor-pointer items-start gap-3 text-sm text-slate-700">
              <input
                type="checkbox"
                name="confirmSchedule"
                checked={form.confirmSchedule}
                onChange={handleCheckboxChange}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#6D28D9] focus:ring-[#6D28D9]"
              />
              <span>
                I understand that live classes are held Monday to Friday, with
                Saturday and Sunday as holidays.{" "}
                <span className="text-red-600">*</span>
              </span>
            </label>
            {errors.confirmSchedule && (
              <p className="mt-1 pl-7 text-xs text-red-600">
                {errors.confirmSchedule}
              </p>
            )}
          </div>

          <div>
            <label className="flex cursor-pointer items-start gap-3 text-sm text-slate-700">
              <input
                type="checkbox"
                name="confirmDuration"
                checked={form.confirmDuration}
                onChange={handleCheckboxChange}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#6D28D9] focus:ring-[#6D28D9]"
              />
              <span>
                I understand that each daily session is 1.5 hours (1 hour
                concepts and 30 minutes hands-on practice).{" "}
                <span className="text-red-600">*</span>
              </span>
            </label>
            {errors.confirmDuration && (
              <p className="mt-1 pl-7 text-xs text-red-600">
                {errors.confirmDuration}
              </p>
            )}
          </div>
        </div>
      </fieldset>

      {/* Section E — Consent */}
      <fieldset className="space-y-3">
        <legend className="w-full border-b border-slate-200 pb-3 text-lg font-bold text-[#0B1F3A]">
          Section E — Consent
        </legend>

        <div>
          <label className="flex cursor-pointer items-start gap-3 text-sm text-slate-700">
            <input
              type="checkbox"
              name="consent"
              checked={form.consent}
              onChange={handleCheckboxChange}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#6D28D9] focus:ring-[#6D28D9]"
            />
            <span>
              I confirm that the information provided above is accurate and I
              agree to be contacted by YUR Academy regarding this course.{" "}
              <span className="text-red-600">*</span>
            </span>
          </label>
          {errors.consent && (
            <p className="mt-1 pl-7 text-xs text-red-600">{errors.consent}</p>
          )}
        </div>
      </fieldset>

      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <div>
            <p className="font-semibold">Application could not be saved</p>
            <p className="mt-1">{serverError}</p>
            <p className="mt-2 text-xs text-red-700">
              You can also reach us directly at{" "}
              {siteConfig.contact.phones.map((p, idx) => (
                <span key={p.raw}>
                  {idx > 0 && " or "}
                  <a href={`tel:${p.raw}`} className="font-semibold underline">
                    {p.display}
                  </a>
                </span>
              ))}
              .
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-col items-start justify-between gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:items-center">
        <p className="text-xs text-slate-500">
          Fields marked with <span className="text-red-600">*</span> are
          required.
        </p>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B1F3A] px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#132E54] disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{isSubmitting ? "Submitting..." : "Submit Application"}</span>
        </button>
      </div>
    </form>
  );
}
