import { Schema, model, models, type InferSchemaType } from "mongoose";

const ApplicationSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    mobileNumber: { type: String, required: true, trim: true },
    whatsappNumber: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    applyingAs: { type: String, required: true },
    organizationType: { type: String, required: true },
    organizationName: { type: String, default: "", trim: true },
    courseSlug: { type: String, required: true, default: "ai-web-development" },
    courseTitle: {
      type: String,
      required: true,
      default: "AI Web Development — 30-Day Training Program",
    },
    preferredMode: { type: String, required: true, default: "Online" },
    confirmSchedule: { type: Boolean, required: true },
    confirmDuration: { type: Boolean, required: true },
    consent: { type: Boolean, required: true },
    status: {
      type: String,
      enum: ["New", "Under Review", "Accepted", "Rejected"],
      default: "New",
      required: true,
    },
    adminNotes: { type: String, default: "", trim: true },
    isArchived: { type: Boolean, default: false, index: true },
    archivedAt: { type: Date, default: null },
    reviewedAt: { type: Date, default: null },
    notificationEmailSentAt: { type: Date, default: null },
    submittedAt: { type: Date, default: Date.now, immutable: true },
  },
  {
    timestamps: true,
    strict: false,
    collection: "course_applications",
  }
);

ApplicationSchema.index({ courseSlug: 1, email: 1 }, { unique: true });
ApplicationSchema.index({ courseSlug: 1, mobileNumber: 1 }, { unique: true });

export type ApplicationDocument = InferSchemaType<typeof ApplicationSchema>;

export const ApplicationModel =
  models.Application || model("Application", ApplicationSchema);
