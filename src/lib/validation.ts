import { z } from "zod";

/**
 * Normalizes an Indian mobile number by stripping spaces, hyphens,
 * and leading +91 / 91 / 0 country prefixes, returning a 10-digit string if valid.
 */
export function normalizeIndianMobile(value: string): string {
  const digits = value.replace(/[\s\-()]/g, "");
  if (digits.startsWith("+91") && digits.length === 13) {
    return digits.slice(3);
  }
  if (digits.startsWith("91") && digits.length === 12) {
    return digits.slice(2);
  }
  if (digits.startsWith("0") && digits.length === 11) {
    return digits.slice(1);
  }
  return digits;
}

export const indianMobileSchema = z
  .string()
  .trim()
  .min(1, "Mobile number is required.")
  .refine(
    (val) => {
      const normalized = normalizeIndianMobile(val);
      return /^[6-9]\d{9}$/.test(normalized);
    },
    {
      message:
        "Enter a valid 10-digit Indian mobile number (e.g. +91 9876543210 or 9876543210).",
    }
  );

export const applyingAsOptions = [
  "College Student",
  "School Student",
  "Working Professional / Employee",
  "Other",
] as const;

export const organizationTypeOptions = [
  "College",
  "School",
  "Business",
  "Other",
] as const;

export const organizationLabelMap: Record<
  (typeof organizationTypeOptions)[number],
  string
> = {
  College: "College Name",
  School: "School Name",
  Business: "Business / Company Name",
  Other: "Organization Name (if applicable)",
};

export const applicationSchema = z
  .object({
    // Section A — Personal Information
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters.")
      .max(120, "Full name must be under 120 characters."),
    email: z
      .string()
      .trim()
      .min(1, "Email address is required.")
      .email("Enter a valid email address."),
    mobileNumber: indianMobileSchema,
    sameAsMobile: z.boolean(),
    whatsappNumber: z.string().trim(),
    city: z
      .string()
      .trim()
      .min(2, "City is required.")
      .max(80, "City must be under 80 characters."),
    state: z
      .string()
      .trim()
      .min(2, "State is required.")
      .max(80, "State must be under 80 characters."),

    // Section B — Applicant Information
    applyingAs: z.enum(applyingAsOptions, {
      error: "Please select how you are applying.",
    }),

    // Section C — Organization Information
    organizationType: z.enum(organizationTypeOptions, {
      error: "Please select an organization type.",
    }),
    organizationName: z
      .string()
      .trim()
      .max(160, "Organization name must be under 160 characters."),

    // Course Details
    courseSlug: z.literal("ai-web-development"),
    preferredMode: z.literal("Online"),
    confirmSchedule: z.boolean().refine((val) => val === true, {
      message: "Please confirm that you understand the Monday–Friday schedule.",
    }),
    confirmDuration: z.boolean().refine((val) => val === true, {
      message:
        "Please confirm that you understand the 1.5-hour daily class duration.",
    }),

    // Consent
    consent: z.boolean().refine((val) => val === true, {
      message: "You must confirm accuracy and agree to be contacted.",
    }),

    // Honeypot field for spam protection
    websiteTrap: z.string().max(0).optional().default(""),
  })
  .superRefine((data, ctx) => {
    // Validate WhatsApp number unless sameAsMobile is checked
    const effectiveWhatsapp = data.sameAsMobile
      ? data.mobileNumber
      : data.whatsappNumber;

    const normalizedWa = normalizeIndianMobile(effectiveWhatsapp);
    if (!/^[6-9]\d{9}$/.test(normalizedWa)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["whatsappNumber"],
        message:
          "Enter a valid 10-digit Indian WhatsApp number (e.g. +91 9876543210).",
      });
    }

    // Conditional organizationName validation
    if (data.organizationType !== "Other" && data.organizationName.length < 2) {
      const label = organizationLabelMap[data.organizationType];
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["organizationName"],
        message: `${label} is required.`,
      });
    }
  });

export type ApplicationFormInput = z.infer<typeof applicationSchema>;

export const contactSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(120, "Full name must be under 120 characters."),
  email: z
    .string()
    .trim()
    .min(1, "Email address is required.")
    .email("Enter a valid email address."),
  phoneNumber: indianMobileSchema,
  subject: z
    .string()
    .trim()
    .min(3, "Subject must be at least 3 characters.")
    .max(160, "Subject must be under 160 characters."),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters.")
    .max(2000, "Message must be under 2000 characters."),
  websiteTrap: z.string().max(0).optional().default(""),
});

export type ContactFormInput = z.infer<typeof contactSchema>;
