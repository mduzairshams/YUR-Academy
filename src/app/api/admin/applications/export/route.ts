import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  getAuthenticatedAdminFromToken,
} from "@/lib/admin-auth";
import { connectToDatabase } from "@/lib/mongodb";
import { ApplicationModel } from "@/models/Application";

function escapeCsvCell(value: unknown): string {
  const raw = value == null ? "" : String(value);
  // Prevent CSV formula injection in spreadsheet tools
  const safe = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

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

    const archived = request.nextUrl.searchParams.get("archived") === "true";
    const filter = archived
      ? { isArchived: true }
      : { $or: [{ isArchived: false }, { isArchived: { $exists: false } }] };

    const docs = await ApplicationModel.find(filter)
      .sort({ submittedAt: -1 })
      .lean<Record<string, unknown>[]>();

    // Dynamically collect all keys across documents (excluding internal __v)
    const keySet = new Set<string>([
      "fullName",
      "email",
      "mobileNumber",
      "whatsappNumber",
      "city",
      "state",
      "applyingAs",
      "organizationType",
      "organizationName",
      "courseTitle",
      "preferredMode",
      "status",
      "adminNotes",
      "submittedAt",
    ]);

    for (const doc of docs) {
      for (const k of Object.keys(doc)) {
        if (k !== "__v" && k !== "_id") {
          keySet.add(k);
        }
      }
    }

    const headers = Array.from(keySet);
    const rows = [
      headers.map(escapeCsvCell).join(","),
      ...docs.map((doc) =>
        headers.map((h) => escapeCsvCell(doc[h])).join(",")
      ),
    ];

    const csv = rows.join("\r\n");
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="yur-academy-applications-${
          archived ? "archived" : "active"
        }.csv"`,
      },
    });
  } catch (error) {
    console.error("GET /api/admin/applications/export error:", error);
    return NextResponse.json(
      { ok: false, message: "Failed to export applications." },
      { status: 500 }
    );
  }
}
