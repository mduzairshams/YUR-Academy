import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  getAuthenticatedAdminFromToken,
} from "@/lib/admin-auth";
import { connectToDatabase } from "@/lib/mongodb";
import { ContactSubmissionModel } from "@/models/ContactSubmission";

export async function GET(request: NextRequest) {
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

    await connectToDatabase();

    const { searchParams } = request.nextUrl;
    const search = searchParams.get("search")?.trim() || "";
    const status = searchParams.get("status")?.trim() || "all";
    const sort = searchParams.get("sort") === "oldest" ? 1 : -1;
    const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(50, Math.max(5, Number.parseInt(searchParams.get("limit") || "10", 10) || 10));

    const filter: Record<string, unknown> = {};
    if (status !== "all") {
      if (status === "New") {
        filter.$or = [{ status: "New" }, { status: { $exists: false } }];
      } else {
        filter.status = status;
      }
    }
    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$and = [
        ...(Array.isArray(filter.$and) ? filter.$and : []),
        { $or: [{ fullName: regex }, { email: regex }, { subject: regex }] },
      ];
    }

    const [total, messages] = await Promise.all([
      ContactSubmissionModel.countDocuments(filter),
      ContactSubmissionModel.find(filter)
        .sort({ submittedAt: sort, createdAt: sort })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
    ]);

    const serialized = messages.map((doc) => ({
      ...doc,
      _id: String(doc._id),
      status: (doc as { status?: string }).status || "New",
      adminNotes: (doc as { adminNotes?: string }).adminNotes || "",
    }));

    return NextResponse.json({
      ok: true,
      messages: serialized,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    console.error("GET /api/admin/contacts error:", error);
    return NextResponse.json(
      { ok: false, message: "Failed to load contact messages." },
      { status: 500 }
    );
  }
}
