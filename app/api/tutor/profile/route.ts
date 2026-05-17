import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";

export async function GET() {
  const auth = await requireAuth(["tutor"]);
  if (auth.error) return auth.error;

  try {
    const profile = await prisma.tutor_profiles.findUnique({
      where: { user_id: auth.session.id },
    });

    return NextResponse.json({ profile });
  } catch (error) {
    console.error("Get tutor profile error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  const auth = await requireAuth(["tutor"]);
  if (auth.error) return auth.error;

  try {
    const { bio, course, year_level, availability } = await request.json();

    const profile = await prisma.tutor_profiles.upsert({
      where: { user_id: auth.session.id },
      update: { bio, course, year_level, availability },
      create: {
        user_id: auth.session.id,
        bio,
        course,
        year_level,
        availability,
      },
    });

    return NextResponse.json({ profile });
  } catch (error) {
    console.error("Update tutor profile error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
