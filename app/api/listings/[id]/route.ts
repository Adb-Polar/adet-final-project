import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";
import { serializeListing } from "@/lib/serialize";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const listingId = Number(id);

    if (Number.isNaN(listingId)) {
      return NextResponse.json({ message: "Invalid listing id" }, { status: 400 });
    }

    const listing = await prisma.tutor_listings.findUnique({
      where: { id: listingId },
      include: {
        tutor: {
          select: {
            id: true,
            full_name: true,
            email: true,
            tutor_profiles: true,
          },
        },
      },
    });

    if (!listing) {
      return NextResponse.json({ message: "Listing not found" }, { status: 404 });
    }

    return NextResponse.json({ listing: serializeListing(listing) });
  } catch (error) {
    console.error("Get listing error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAuth(["tutor", "admin"]);
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const listingId = Number(id);

    if (Number.isNaN(listingId)) {
      return NextResponse.json({ message: "Invalid listing id" }, { status: 400 });
    }

    const existing = await prisma.tutor_listings.findUnique({
      where: { id: listingId },
    });

    if (!existing) {
      return NextResponse.json({ message: "Listing not found" }, { status: 404 });
    }

    if (
      auth.session.role === "tutor" &&
      existing.tutor_id !== auth.session.id
    ) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const listing = await prisma.tutor_listings.update({
      where: { id: listingId },
      data: {
        subject_name: body.subject_name ?? existing.subject_name,
        course_code: body.course_code ?? existing.course_code,
        description: body.description ?? existing.description,
        rate_per_hour:
          body.rate_per_hour !== undefined
            ? body.rate_per_hour
            : existing.rate_per_hour,
        status: body.status ?? existing.status,
      },
    });

    return NextResponse.json({ listing: serializeListing(listing) });
  } catch (error) {
    console.error("Update listing error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireAuth(["tutor", "admin"]);
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const listingId = Number(id);

    const existing = await prisma.tutor_listings.findUnique({
      where: { id: listingId },
    });

    if (!existing) {
      return NextResponse.json({ message: "Listing not found" }, { status: 404 });
    }

    if (
      auth.session.role === "tutor" &&
      existing.tutor_id !== auth.session.id
    ) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    await prisma.tutor_listings.delete({ where: { id: listingId } });
    return NextResponse.json({ message: "Listing deleted" });
  } catch (error) {
    console.error("Delete listing error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
