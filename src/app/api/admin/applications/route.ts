import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  getAuthenticatedAdminFromToken,
} from "@/lib/admin-auth";
import { connectToDatabase } from "@/lib/mongodb";
import { ApplicationModel } from "@/models/Application";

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
    const course = searchParams.get("course")?.trim() || "all";
    const status = searchParams.get("status")?.trim() || "all";
    const sort = searchParams.get("sort") === "oldest" ? 1 : -1;
    const archived = searchParams.get("archived") === "true";
    const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(50, Math.max(5, Number.parseInt(searchParams.get("limit") || "10", 10) || 10));

    const filter: Record<string, unknown> = archived
      ? { isArchived: true }
      : { $or: [{ isArchived: false }, { isArchived: { $exists: false } }] };

    if (course !== "all") {
      filter.courseSlug = course;
    }

    if (status !== "all") {
      if (status === "New") {
        filter.$and = [
          ...(Array.isArray(filter.$and) ? filter.$and : []),
          { $or: [{ status: "New" }, { status: { $exists: false } }] },
        ];
      } else {
        filter.status = status;
      }
    }

    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$and = [
        ...(Array.isArray(filter.$and) ? filter.$and : []),
        { $or: [{ fullName: regex }, { email: regex }] },
      ];
    }

    const [totalFiltered, applications, allActiveDocs, archivedCount, distinctCourses] =
      await Promise.all([
        ApplicationModel.countDocuments(filter),
        ApplicationModel.find(filter)
          .sort({ submittedAt: sort, createdAt: sort })
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),
        ApplicationModel.find({
          $or: [{ isArchived: false }, { isArchived: { $exists: false } }],
        })
          .select("email status")
          .lean<{ email?: string; status?: string }[]>(),
        ApplicationModel.countDocuments({ isArchived: true }),
        ApplicationModel.distinct("courseTitle"),
      ]);

    const uniqueStudents = new Set(
      allActiveDocs.map((d) => (d.email || "").toLowerCase()).filter(Boolean)
    ).size;

    let newCount = 0;
    let underReviewCount = 0;
    let acceptedCount = 0;
    let rejectedCount = 0;

    for (const doc of allActiveDocs) {
      const s = doc.status || "New";
      if (s === "New") newCount += 1;
      else if (s === "Under Review") underReviewCount += 1;
      else if (s === "Accepted") acceptedCount += 1;
      else if (s === "Rejected") rejectedCount += 1;
    }

    const serialized = applications.map((doc) => ({
      ...doc,
      _id: String(doc._id),
      status: (doc as { status?: string }).status || "New",
      adminNotes: (doc as { adminNotes?: string }).adminNotes || "",
      isArchived: Boolean((doc as { isArchived?: boolean }).isArchived),
    }));

    return NextResponse.json({
      ok: true,
      applications: serialized,
      pagination: {
        page,
        limit,
        total: totalFiltered,
        totalPages: Math.max(1, Math.ceil(totalFiltered / limit)),
      },
      courses: distinctCourses.filter(Boolean),
      stats: {
        totalApplications: allActiveDocs.length,
        totalRegisteredStudents: uniqueStudents,
        newCount,
        underReviewCount,
        acceptedCount,
        rejectedCount,
        archivedCount,
      },
    });
  } catch (error) {
    console.error("GET /api/admin/applications error:", error);
    return NextResponse.json(
      { ok: false, message: "Failed to load applications." },
      { status: 500 }
    );
  }
}
