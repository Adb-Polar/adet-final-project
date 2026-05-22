import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { formatSessionDate, formatSessionTime } from "@/lib/session-datetime";
import { sessionStatusClassName } from "@/lib/session-status";
import { SessionProof } from "@/components/SessionProof";

type PageProps = { params: Promise<{ id: string }> };

export default async function TutorSessionInfoPage({ params }: PageProps) {
  const auth = await getSession();
  if (!auth || auth.role !== "tutor") redirect("/login");

  const { id } = await params;
  const sessionId = Number(id);
  if (Number.isNaN(sessionId)) notFound();

  const booking = await prisma.tutoring_sessions.findUnique({
    where: { id: sessionId },
    include: {
      student: {
        select: {
          id: true,
          full_name: true,
          email: true,
        },
      },
      listing: {
        select: {
          id: true,
          subject_name: true,
          course_code: true,
          rate_per_hour: true,
        },
      },
    },
  });

  if (!booking || booking.tutor_id !== auth.id) notFound();

  return (
    <div className="max-w-3xl space-y-8">
      <Link
        href={`/tutor/sessions/${booking.id}`}
        className="text-sm text-brand hover:underline"
      >
        ← Back to Bookings list
      </Link>

      <div>
        <span className="badge-brand text-xs font-semibold mb-2">
          Session Details
        </span>
        <h1 className="display-title text-3xl">{booking.listing.subject_name}</h1>
        {booking.listing.course_code && (
          <p className="mt-1 text-brand">{booking.listing.course_code}</p>
        )}
      </div>

      {/* Session Metadata Card */}
      <section className="card-surface p-6 space-y-4">
        <h2 className="text-lg font-semibold text-ink">Booking Information</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-1">Student</p>
            <p className="font-medium">{booking.student.full_name}</p>
            <p className="text-sm text-ink-muted">{booking.student.email}</p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-1">Session Rate</p>
            <p className="font-medium">
              {booking.listing.rate_per_hour ? `₱${booking.listing.rate_per_hour} per hour` : "Free"}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-1">Date & Time</p>
            <p className="font-medium">
              {booking.session_date ? formatSessionDate(booking.session_date) : "Not set"}
              {booking.session_time ? ` at ${formatSessionTime(booking.session_time)}` : ""}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-1">Current Status</p>
            <span
              className={`inline-block rounded-full px-3 py-1 text-xs font-medium capitalize mt-1 ${sessionStatusClassName(
                booking.status
              )}`}
            >
              {booking.status}
            </span>
          </div>
        </div>
      </section>

      {/* Session Proof/Proceedings Form */}
      {(booking.status === "approved" || booking.status === "completed") && (
        <SessionProof
          sessionId={booking.id}
          initialNotes={booking.proof_notes}
          initialImage={booking.proof_image}
        />
      )}
    </div>
  );
}
