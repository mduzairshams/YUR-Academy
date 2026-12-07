import { NextRequest, NextResponse } from "next/server";
import { applicationSchema, normalizeIndianMobile } from "@/lib/validation";
import { checkRateLimit, sanitizeText } from "@/lib/security";
import { connectToDatabase, isMongoConfigured } from "@/lib/mongodb";
import { sendApplicationNotificationEmail } from "@/lib/email";
import { ApplicationModel } from "@/models/Application";

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";

    const rate = checkRateLimit(`apply:${ip}`, 6, 10 * 60 * 1000);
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

    const parsed = applicationSchema.safeParse(body);
    if (!parsed.success) {
      const errors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!errors[key]) errors[key] = issue.message;
      }
      return NextResponse.json(
        {
          ok: false,
          message: "Please review the highlighted fields and try again.",
          errors,
        },
        { status: 400 }
      );
    }

    // Honeypot triggered — silently reject as invalid
    if (parsed.data.websiteTrap) {
      return NextResponse.json(
        { ok: false, message: "Invalid submission." },
        { status: 400 }
      );
    }

    // Never pretend an application was saved if MongoDB is not configured yet
    if (!isMongoConfigured()) {
      return NextResponse.json(
        {
          ok: false,
          code: "DB_NOT_CONFIGURED",
          message:
            "Database storage is not connected yet. Applications cannot be saved until MONGODB_URI is configured.",
        },
        { status: 503 }
      );
    }

    const normalizedMobile = normalizeIndianMobile(parsed.data.mobileNumber);
    const normalizedWhatsapp = normalizeIndianMobile(
      parsed.data.sameAsMobile
        ? parsed.data.mobileNumber
        : parsed.data.whatsappNumber
    );
    const sanitizedEmail = sanitizeText(parsed.data.email).toLowerCase();

    await connectToDatabase();

    // Duplicate submission protection
    const existing = await ApplicationModel.findOne({
      courseSlug: parsed.data.courseSlug,
      $or: [{ email: sanitizedEmail }, { mobileNumber: normalizedMobile }],
    }).lean();

    if (existing) {
      return NextResponse.json(
        {
          ok: false,
          code: "DUPLICATE_APPLICATION",
          message:
            "An application with this email address or mobile number has already been submitted for AI Web Development.",
        },
        { status: 409 }
      );
    }

    const submittedAt = new Date();
    const created = await ApplicationModel.create({
      fullName: sanitizeText(parsed.data.fullName),
      email: sanitizedEmail,
      mobileNumber: normalizedMobile,
      whatsappNumber: normalizedWhatsapp,
      city: sanitizeText(parsed.data.city),
      state: sanitizeText(parsed.data.state),
      applyingAs: parsed.data.applyingAs,
      organizationType: parsed.data.organizationType,
      organizationName: sanitizeText(parsed.data.organizationName),
      courseSlug: parsed.data.courseSlug,
      courseTitle: "AI Web Development — 30-Day Training Program",
      preferredMode: parsed.data.preferredMode,
      confirmSchedule: parsed.data.confirmSchedule,
      confirmDuration: parsed.data.confirmDuration,
      consent: parsed.data.consent,
      submittedAt,
    });

    // Send admin notification email without breaking application submission if Resend fails
    try {
      const claim = await ApplicationModel.findOneAndUpdate(
        { _id: created._id, notificationEmailSentAt: null },
        { $set: { notificationEmailSentAt: new Date() } },
        { new: true }
      );

      if (claim) {
        const emailResult = await sendApplicationNotificationEmail({
          applicationId: String(created._id),
          fullName: created.fullName,
          courseTitle: created.courseTitle,
          email: created.email,
          submittedAt,
        });

        if (!emailResult.ok) {
          console.error(
            "Admin notification email failed (application still saved):",
            emailResult.error
          );
          await ApplicationModel.updateOne(
            { _id: created._id },
            { $set: { notificationEmailSentAt: null } }
          );
        }
      }
    } catch (emailErr) {
      console.error(
        "Admin notification email error (application still saved):",
        emailErr
      );
    }

    return NextResponse.json(
      {
        ok: true,
        applicationId: String(created._id),
        message: "Application submitted successfully.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/applications error:", error);
    return NextResponse.json(
      {
        ok: false,
        message:
          "An unexpected server error occurred while saving your application.",
      },
      { status: 500 }
    );
  }
}
