import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";
import {
  ADMIN_SESSION_COOKIE,
  getAuthenticatedAdminFromToken,
} from "@/lib/admin-auth";
import { connectToDatabase } from "@/lib/mongodb";
import { sanitizeText } from "@/lib/security";
import { ApplicationModel } from "@/models/Application";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { ok: false, message: "Invalid application ID." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const doc = await ApplicationModel.findById(id).lean();
    if (!doc) {
      return NextResponse.json(
        { ok: false, message: "Application not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      application: {
        ...doc,
        _id: String((doc as { _id: unknown })._id),
        status: (doc as { status?: string }).status || "New",
        adminNotes: (doc as { adminNotes?: string }).adminNotes || "",
        isArchived: Boolean((doc as { isArchived?: boolean }).isArchived),
      },
    });
  } catch (error) {
    console.error("GET /api/admin/applications/[id] error:", error);
    return NextResponse.json(
      { ok: false, message: "Failed to load application." },
      { status: 500 }
    );
  }
}

const patchSchema = z.object({
  status: z.enum(["New", "Under Review", "Accepted", "Rejected"]).optional(),
  adminNotes: z.string().max(4000).optional(),
  isArchived: z.boolean().optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { ok: false, message: "Invalid application ID." },
        { status: 400 }
      );
    }

    const body: unknown = await request.json().catch(() => null);
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, message: "Invalid update payload." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const updateFields: Record<string, unknown> = {};
    if (parsed.data.status !== undefined) {
      updateFields.status = parsed.data.status;
      if (parsed.data.status !== "New") {
        updateFields.reviewedAt = new Date();
      }
    }
    if (parsed.data.adminNotes !== undefined) {
      updateFields.adminNotes = sanitizeText(parsed.data.adminNotes);
    }
    if (parsed.data.isArchived !== undefined) {
      updateFields.isArchived = parsed.data.isArchived;
      updateFields.archivedAt = parsed.data.isArchived ? new Date() : null;
    }

    const updated = await ApplicationModel.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json(
        { ok: false, message: "Application not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      application: {
        ...updated,
        _id: String((updated as { _id: unknown })._id),
      },
    });
  } catch (error) {
    console.error("PATCH /api/admin/applications/[id] error:", error);
    return NextResponse.json(
      { ok: false, message: "Failed to update application." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { ok: false, message: "Invalid application ID." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const deleted = await ApplicationModel.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json(
        { ok: false, message: "Application not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/admin/applications/[id] error:", error);
    return NextResponse.json(
      { ok: false, message: "Failed to delete application." },
      { status: 500 }
    );
  }
}
