import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";
import {
  ADMIN_SESSION_COOKIE,
  getAuthenticatedAdminFromToken,
} from "@/lib/admin-auth";
import { connectToDatabase } from "@/lib/mongodb";
import { sanitizeText } from "@/lib/security";
import { ContactSubmissionModel } from "@/models/ContactSubmission";

const patchContactSchema = z.object({
  status: z.enum(["New", "Reviewed", "Resolved"]).optional(),
  adminNotes: z.string().max(4000).optional(),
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
        { ok: false, message: "Invalid message ID." },
        { status: 400 }
      );
    }

    const body: unknown = await request.json().catch(() => null);
    const parsed = patchContactSchema.safeParse(body);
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
    }
    if (parsed.data.adminNotes !== undefined) {
      updateFields.adminNotes = sanitizeText(parsed.data.adminNotes);
    }

    const updated = await ContactSubmissionModel.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json(
        { ok: false, message: "Message not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      contact: {
        ...updated,
        _id: String((updated as { _id: unknown })._id),
      },
    });
  } catch (error) {
    console.error("PATCH /api/admin/contacts/[id] error:", error);
    return NextResponse.json(
      { ok: false, message: "Failed to update message." },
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
        { ok: false, message: "Invalid message ID." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const deleted = await ContactSubmissionModel.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json(
        { ok: false, message: "Message not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/admin/contacts/[id] error:", error);
    return NextResponse.json(
      { ok: false, message: "Failed to delete message." },
      { status: 500 }
    );
  }
}
