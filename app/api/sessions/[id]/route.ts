import { NextResponse } from "next/server";
import type { SessionStatus } from "@prisma/client";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";

const VALID_STATUSES: SessionStatus[] = [
  "pending",
  "approved",
  "completed",
  "cancelled",
];

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAuth(["tutor", "admin"]);
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const sessionId = Number(id);
    const { status } = await request.json();

    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        { message: "Invalid status" },
        { status: 400 },
      );
    }

    const existing = await prisma.tutoring_sessions.findUnique({
      where: { id: sessionId },
    });

    if (!existing) {
      return NextResponse.json({ message: "Session not found" }, { status: 404 });
    }

    if (
      auth.session.role === "tutor" &&
      existing.tutor_id !== auth.session.id
    ) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const session = await prisma.tutoring_sessions.update({
      where: { id: sessionId },
      data: { status },
    });

    return NextResponse.json({ session });
  } catch (error) {
    console.error("Update session error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
