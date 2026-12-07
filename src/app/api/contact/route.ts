import { NextRequest, NextResponse } from "next/server";
import { contactSchema, normalizeIndianMobile } from "@/lib/validation";
import { checkRateLimit, sanitizeText } from "@/lib/security";
import { connectToDatabase, isMongoConfigured } from "@/lib/mongodb";
import { sendContactNotificationEmail } from "@/lib/email";
import { ContactSubmissionModel } from "@/models/ContactSubmission";

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";

    const rate = checkRateLimit(`contact:${ip}`, 8, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          ok: false,
          message: `Too many requests. Please wait ${rate.retryAfterSeconds ?? 60} seconds before trying again.`,
        },
        { status: 429 }
      );
    }

    const body: unknown = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { ok: false, message: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      const errors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!errors[key]) errors[key] = issue.message;
      }
      return NextResponse.json(
        {
          ok: false,
          message: "Please check the highlighted fields and try again.",
          errors,
        },
        { status: 400 }
      );
    }

    if (parsed.data.websiteTrap) {
      return NextResponse.json(
        { ok: false, message: "Invalid submission." },
        { status: 400 }
      );
    }

    if (!isMongoConfigured()) {
      return NextResponse.json(
        {
          ok: false,
          code: "DB_NOT_CONFIGURED",
          message:
            "Database storage is not connected yet. Messages cannot be saved until MONGODB_URI is configured.",
        },
        { status: 503 }
      );
    }

    await connectToDatabase();

    const submittedAt = new Date();
    const created = await ContactSubmissionModel.create({
      fullName: sanitizeText(parsed.data.fullName),
      email: sanitizeText(parsed.data.email).toLowerCase(),
      phoneNumber: normalizeIndianMobile(parsed.data.phoneNumber),
      subject: sanitizeText(parsed.data.subject),
      message: sanitizeText(parsed.data.message),
      submittedAt,
    });

    try {
      const claim = await ContactSubmissionModel.findOneAndUpdate(
        { _id: created._id, notificationEmailSentAt: null },
        { $set: { notificationEmailSentAt: new Date() } },
        { new: true }
      );

      if (claim) {
        const emailResult = await sendContactNotificationEmail({
          contactId: String(created._id),
          fullName: created.fullName,
          email: created.email,
          phoneNumber: created.phoneNumber,
          subject: created.subject,
          message: created.message,
          submittedAt,
        });

        if (!emailResult.ok) {
          console.error(
            "Contact notification email failed (message still saved):",
            emailResult.error
          );
          await ContactSubmissionModel.updateOne(
            { _id: created._id },
            { $set: { notificationEmailSentAt: null } }
          );
        }
      }
    } catch (emailErr) {
      console.error(
        "Contact notification email error (message still saved):",
        emailErr
      );
    }

    return NextResponse.json(
      {
        ok: true,
        message: "Your message has been received.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/contact error:", error);
    return NextResponse.json(
      {
        ok: false,
        message:
          "An unexpected server error occurred while saving your message.",
      },
      { status: 500 }
    );
  }
}
