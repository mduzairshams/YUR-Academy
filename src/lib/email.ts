import { Resend } from "resend";

function getResendConfig() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const adminEmail =
    process.env.ADMIN_NOTIFICATION_EMAIL?.trim() || "yurlibrary@gmail.com";
  const from =
    process.env.EMAIL_FROM?.trim() ||
    "YUR Academy <onboarding@resend.dev>";
  const dashboardUrl =
    process.env.ADMIN_DASHBOARD_URL?.trim().replace(/\/+$/, "") ||
    "https://yur-academy.vercel.app/admin";

  return { apiKey, adminEmail, from, dashboardUrl };
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendTestEmail(): Promise<{
  ok: boolean;
  id?: string;
  error?: string;
}> {
  const { apiKey, adminEmail, from } = getResendConfig();

  if (!apiKey) {
    return { ok: false, error: "RESEND_API_KEY is not configured." };
  }
  if (!adminEmail) {
    return {
      ok: false,
      error: "ADMIN_NOTIFICATION_EMAIL is not configured.",
    };
  }

  const resend = new Resend(apiKey);
  const { data, error } = await resend.emails.send({
    from,
    to: [adminEmail],
    subject: "YUR Academy - Resend Integration Test",
    text: "Congratulations! Your Resend email integration is working successfully.",
    html: `<div style="font-family:system-ui,-apple-system,sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;">
      <h2 style="color:#0B1F3A;margin:0 0 12px;">YUR Academy — Resend Integration Test</h2>
      <p style="color:#334155;font-size:15px;line-height:1.6;margin:0;">
        Congratulations! Your Resend email integration is working successfully.
      </p>
    </div>`,
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  return { ok: true, id: data?.id };
}

export interface ApplicationNotificationPayload {
  applicationId: string;
  fullName: string;
  courseTitle: string;
  email: string;
  submittedAt: Date;
}

export async function sendApplicationNotificationEmail(
  payload: ApplicationNotificationPayload
): Promise<{ ok: boolean; id?: string; error?: string }> {
  const { apiKey, adminEmail, from, dashboardUrl } = getResendConfig();

  if (!apiKey || !adminEmail) {
    return {
      ok: false,
      error: "Resend environment variables are not fully configured.",
    };
  }

  const applicationLink = `${dashboardUrl}?applicationId=${encodeURIComponent(
    payload.applicationId
  )}`;
  const formattedDate = payload.submittedAt.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  });

  const resend = new Resend(apiKey);
  const { data, error } = await resend.emails.send({
    from,
    to: [adminEmail],
    subject: `New Course Application: ${payload.fullName} — ${payload.courseTitle}`,
    text: [
      "A new course application has been submitted on YUR Academy.",
      "",
      `Student Name: ${payload.fullName}`,
      `Course: ${payload.courseTitle}`,
      `Email: ${payload.email}`,
      `Application ID: ${payload.applicationId}`,
      `Submission Date: ${formattedDate}`,
      "",
      `View Application in Admin Dashboard: ${applicationLink}`,
    ].join("\n"),
    html: `<div style="font-family:system-ui,-apple-system,sans-serif;max-width:600px;margin:0 auto;padding:28px;border:1px solid #e2e8f0;border-radius:12px;background:#ffffff;">
      <p style="color:#6D28D9;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;margin:0 0 8px;">
        YUR Academy &bull; New Application
      </p>
      <h2 style="color:#0B1F3A;margin:0 0 18px;font-size:20px;">
        Course Application Received
      </h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px;color:#334155;margin-bottom:24px;">
        <tr>
          <td style="padding:8px 0;border-bottom:1px solid #f1f5f9;color:#64748b;width:150px;">Student Name</td>
          <td style="padding:8px 0;border-bottom:1px solid #f1f5f9;font-weight:600;color:#0B1F3A;">${escapeHtml(payload.fullName)}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;border-bottom:1px solid #f1f5f9;color:#64748b;">Course</td>
          <td style="padding:8px 0;border-bottom:1px solid #f1f5f9;font-weight:600;color:#0B1F3A;">${escapeHtml(payload.courseTitle)}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;border-bottom:1px solid #f1f5f9;color:#64748b;">Email</td>
          <td style="padding:8px 0;border-bottom:1px solid #f1f5f9;">${escapeHtml(payload.email)}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;border-bottom:1px solid #f1f5f9;color:#64748b;">Application ID</td>
          <td style="padding:8px 0;border-bottom:1px solid #f1f5f9;font-family:monospace;font-size:13px;">${escapeHtml(payload.applicationId)}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;color:#64748b;">Submission Date</td>
          <td style="padding:8px 0;">${escapeHtml(formattedDate)}</td>
        </tr>
      </table>
      <a href="${escapeHtml(applicationLink)}" style="display:inline-block;background:#0B1F3A;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;padding:12px 22px;border-radius:8px;">
        View Application in Admin Dashboard
      </a>
    </div>`,
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  return { ok: true, id: data?.id };
}

export interface ContactNotificationPayload {
  contactId: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  subject: string;
  message: string;
  submittedAt: Date;
}

export async function sendContactNotificationEmail(
  payload: ContactNotificationPayload
): Promise<{ ok: boolean; id?: string; error?: string }> {
  const { apiKey, adminEmail, from, dashboardUrl } = getResendConfig();

  if (!apiKey || !adminEmail) {
    return {
      ok: false,
      error: "Resend environment variables are not fully configured.",
    };
  }

  const contactLink = `${dashboardUrl}?tab=contacts&contactId=${encodeURIComponent(
    payload.contactId
  )}`;
  const formattedDate = payload.submittedAt.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  });

  const resend = new Resend(apiKey);
  const { data, error } = await resend.emails.send({
    from,
    to: [adminEmail],
    subject: `New Contact Message: ${payload.subject} — ${payload.fullName}`,
    text: [
      "A new contact form message has been submitted on YUR Academy.",
      "",
      `Name: ${payload.fullName}`,
      `Email: ${payload.email}`,
      `Phone: ${payload.phoneNumber}`,
      `Subject: ${payload.subject}`,
      `Submitted At: ${formattedDate}`,
      "",
      "Message:",
      payload.message,
      "",
      `View in Admin Dashboard: ${contactLink}`,
    ].join("\n"),
    html: `<div style="font-family:system-ui,-apple-system,sans-serif;max-width:600px;margin:0 auto;padding:28px;border:1px solid #e2e8f0;border-radius:12px;background:#ffffff;">
      <p style="color:#6D28D9;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;margin:0 0 8px;">
        YUR Academy &bull; Contact Inquiry
      </p>
      <h2 style="color:#0B1F3A;margin:0 0 18px;font-size:20px;">
        New Contact Message
      </h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px;color:#334155;margin-bottom:20px;">
        <tr>
          <td style="padding:8px 0;border-bottom:1px solid #f1f5f9;color:#64748b;width:130px;">Name</td>
          <td style="padding:8px 0;border-bottom:1px solid #f1f5f9;font-weight:600;color:#0B1F3A;">${escapeHtml(payload.fullName)}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;border-bottom:1px solid #f1f5f9;color:#64748b;">Email</td>
          <td style="padding:8px 0;border-bottom:1px solid #f1f5f9;">${escapeHtml(payload.email)}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;border-bottom:1px solid #f1f5f9;color:#64748b;">Phone</td>
          <td style="padding:8px 0;border-bottom:1px solid #f1f5f9;">${escapeHtml(payload.phoneNumber)}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;border-bottom:1px solid #f1f5f9;color:#64748b;">Subject</td>
          <td style="padding:8px 0;border-bottom:1px solid #f1f5f9;font-weight:600;color:#0B1F3A;">${escapeHtml(payload.subject)}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;color:#64748b;">Submitted At</td>
          <td style="padding:8px 0;">${escapeHtml(formattedDate)}</td>
        </tr>
      </table>
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:14px;margin-bottom:24px;font-size:14px;line-height:1.6;color:#334155;white-space:pre-wrap;">${escapeHtml(payload.message)}</div>
      <a href="${escapeHtml(contactLink)}" style="display:inline-block;background:#0B1F3A;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;padding:12px 22px;border-radius:8px;">
        View Message in Admin Dashboard
      </a>
    </div>`,
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  return { ok: true, id: data?.id };
}
