import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";
import { serializeListing } from "@/lib/serialize";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const subject = searchParams.get("subject")?.trim();
    const course = searchParams.get("course")?.trim();
    const status = searchParams.get("status") ?? "active";

    const listings = await prisma.tutor_listings.findMany({
      where: {
        status: status === "all" ? undefined : "active",
        ...(subject
          ? { subject_name: { contains: subject } }
          : {}),
        ...(course
          ? {
              OR: [
                { course_code: { contains: course } },
                {
                  tutor: {
                    tutor_profiles: {
                      some: { course: { contains: course } },
                    },
                  },
                },
              ],
            }
          : {}),
      },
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
      orderBy: { created_at: "desc" },
    });

    return NextResponse.json({
      listings: listings.map((listing) =>
        serializeListing(listing),
      ),
    });
  } catch (error) {
    console.error("List listings error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAuth(["tutor"]);
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const { subject_name, course_code, description, rate_per_hour, status } =
      body;

    if (!subject_name) {
      return NextResponse.json(
        { message: "Subject name is required" },
        { status: 400 },
      );
    }

    const listing = await prisma.tutor_listings.create({
      data: {
        tutor_id: auth.session.id,
        subject_name,
        course_code: course_code || null,
        description: description || null,
        rate_per_hour: rate_per_hour != null ? rate_per_hour : null,
        status: status === "inactive" ? "inactive" : "active",
      },
    });

    return NextResponse.json(
      { listing: serializeListing(listing) },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create listing error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
