import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  getAuthenticatedAdminFromToken,
} from "@/lib/admin-auth";
import { sendTestEmail } from "@/lib/email";

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
    const auth = await getAuthenticatedAdminFromToken(token);

    if (auth.status === "unauthenticated") {
      return NextResponse.json(
        { ok: false, message: "Authentication required." },
        { status: 401 }
      );
    }
    if (auth.status === "forbidden") {
      return NextResponse.json(
        { ok: false, message: "Forbidden: admin role required." },
        { status: 403 }
      );
    }

    const result = await sendTestEmail();
    if (!result.ok) {
      return NextResponse.json(
        { ok: false, message: result.error || "Failed to send test email." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      id: result.id,
      message: "Test email sent successfully.",
    });
  } catch (error) {
    console.error("POST /api/admin/email-test error:", error);
    return NextResponse.json(
      { ok: false, message: "Unexpected error sending test email." },
      { status: 500 }
    );
  }
}
