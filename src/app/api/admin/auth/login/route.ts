import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/security";
import { connectToDatabase, isMongoConfigured } from "@/lib/mongodb";
import { AdminUserModel } from "@/models/AdminUser";
import {
  createSessionToken,
  getSessionCookieOptions,
  verifyPassword,
} from "@/lib/admin-auth";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";

    const rate = checkRateLimit(`admin-login:${ip}`, 10, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          ok: false,
          message: `Too many sign-in attempts. Try again in ${rate.retryAfterSeconds ?? 60}s.`,
        },
        { status: 429 }
      );
    }

    const body: unknown = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, message: "Please provide a valid email and password." },
        { status: 400 }
      );
    }

    if (!isMongoConfigured()) {
      return NextResponse.json(
        { ok: false, message: "Database is not configured." },
        { status: 503 }
      );
    }

    await connectToDatabase();

    const email = parsed.data.email.toLowerCase();
    const user = await AdminUserModel.findOne({ email }).lean<{
      _id: unknown;
      name: string;
      email: string;
      passwordHash: string;
      role: string;
      isActive: boolean;
    } | null>();

    if (!user || !user.isActive || !verifyPassword(parsed.data.password, user.passwordHash)) {
      return NextResponse.json(
        { ok: false, message: "Invalid email or password." },
        { status: 401 }
      );
    }

    if (user.role !== "admin") {
      return NextResponse.json(
        { ok: false, message: "Unauthorized: admin access required." },
        { status: 403 }
      );
    }

    const token = createSessionToken({
      sub: String(user._id),
      email: user.email,
      role: user.role,
    });

    const response = NextResponse.json({
      ok: true,
      admin: {
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

    const cookieOpts = getSessionCookieOptions();
    response.cookies.set(cookieOpts.name, token, cookieOpts);
    return response;
  } catch (error) {
    console.error("POST /api/admin/auth/login error:", error);
    return NextResponse.json(
      { ok: false, message: "Unable to sign in right now." },
      { status: 500 }
    );
  }
}
