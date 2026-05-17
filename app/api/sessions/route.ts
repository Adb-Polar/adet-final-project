import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";
import {
  isSessionBeforeMinBookingDay,
  SESSION_DATE_TOO_SOON_MESSAGE,
} from "@/lib/session-datetime";
import {
  ACTIVE_SESSION_STATUSES,
  DUPLICATE_BOOKING_MESSAGE,
  parseSessionTimeForDb,
} from "@/lib/session-booking";

export async function GET() {
  const auth = await requireAuth(["student", "tutor", "admin"]);
  if (auth.error) return auth.error;

  try {
    const where =
      auth.session.role === "admin"
        ? {}
        : auth.session.role === "tutor"
          ? { tutor_id: auth.session.id }
          : { student_id: auth.session.id };

    const sessions = await prisma.tutoring_sessions.findMany({
      where,
      include: {
        student: { select: { id: true, full_name: true, email: true } },
        tutor: { select: { id: true, full_name: true, email: true } },
        listing: {
          select: {
            id: true,
            subject_name: true,
            course_code: true,
          },
        },
      },
      orderBy: { created_at: "desc" },
    });

    return NextResponse.json({ sessions });
  } catch (error) {
    console.error("List sessions error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAuth(["student"]);
  if (auth.error) return auth.error;

  try {
    const { listing_id, session_date, session_time } = await request.json();

    if (!listing_id || !session_date || !session_time) {
      return NextResponse.json(
        { message: "Listing, session date, and session time are required" },
        { status: 400 },
      );
    }

    if (isSessionBeforeMinBookingDay(String(session_date))) {
      return NextResponse.json(
        { message: SESSION_DATE_TOO_SOON_MESSAGE },
        { status: 400 },
      );
    }

    const listing = await prisma.tutor_listings.findUnique({
      where: { id: Number(listing_id) },
    });

    if (!listing || listing.status !== "active") {
      return NextResponse.json(
        { message: "Listing not found or inactive" },
        { status: 404 },
      );
    }

    const existingBooking = await prisma.tutoring_sessions.findFirst({
      where: {
        student_id: auth.session.id,
        listing_id: listing.id,
        status: { in: ACTIVE_SESSION_STATUSES },
      },
    });

    if (existingBooking) {
      return NextResponse.json(
        { message: DUPLICATE_BOOKING_MESSAGE },
        { status: 409 },
      );
    }

    const session = await prisma.tutoring_sessions.create({
      data: {
        student_id: auth.session.id,
        tutor_id: listing.tutor_id,
        listing_id: listing.id,
        session_date: new Date(session_date),
        session_time: parseSessionTimeForDb(String(session_time)),
        status: "pending",
      },
      include: {
        listing: true,
        tutor: { select: { id: true, full_name: true, email: true } },
      },
    });

    return NextResponse.json({ session }, { status: 201 });
  } catch (error) {
    console.error("Create session error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
