import { Schema, model, models, type InferSchemaType } from "mongoose";

const ContactSubmissionSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phoneNumber: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    submittedAt: { type: Date, default: Date.now, immutable: true },
  },
  {
    timestamps: true,
    collection: "contact_submissions",
  }
);

export type ContactSubmissionDocument = InferSchemaType<
  typeof ContactSubmissionSchema
>;

export const ContactSubmissionModel =
  models.ContactSubmission ||
  model("ContactSubmission", ContactSubmissionSchema);
