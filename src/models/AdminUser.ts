import { Schema, model, models, type InferSchemaType } from "mongoose";

const AdminUserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["admin", "student"],
      default: "student",
      required: true,
    },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    collection: "admin_users",
  }
);

export type AdminUserDocument = InferSchemaType<typeof AdminUserSchema>;

export const AdminUserModel =
  models.AdminUser || model("AdminUser", AdminUserSchema);
