import Link from "next/link";
import type { SessionStatus } from "@prisma/client";
import { SessionStatusControls } from "@/components/SessionStatusControls";
import {
  formatSessionDate,
  formatSessionTime,
} from "@/lib/session-datetime";
export type TutorBookingRow = {
  id: number;
  status: SessionStatus;
  session_date: Date | null;
  session_time: Date | null;
  created_at: Date;
  student: {
    id: number;
    full_name: string;
  };
};

type TutorListingBookingsProps = {
  bookings: TutorBookingRow[];
  highlightSessionId?: number;
};

export function TutorListingBookings({
  bookings,
  highlightSessionId,
}: TutorListingBookingsProps) {
  if (bookings.length === 0) {
    return (
      <p className="text-sm text-ink-muted">No students have booked this listing yet.</p>
    );
  }

  return (
    <div className="space-y-3">
      {bookings.map((booking) => {
        const isHighlighted = booking.id === highlightSessionId;

        return (
          <div
            key={booking.id}
            className={`panel-surface flex flex-wrap items-start justify-between gap-4 p-4 ${
              isHighlighted ? "ring-2 ring-brand" : ""
            }`}
          >
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/students/profile/${booking.student.id}`}
                  className="font-medium text-brand hover:underline"
                >
                  {booking.student.full_name}
                </Link>
                {isHighlighted && (
                  <span className="text-xs font-medium text-brand">
                    This booking
                  </span>
                )}
              </div>
              {booking.session_date && (
                <p className="text-sm text-ink-muted">
                  {formatSessionDate(booking.session_date)}
                  {booking.session_time &&
                    ` at ${formatSessionTime(booking.session_time)}`}
                </p>
              )}
              <p className="text-xs text-ink-muted">
                Requested {booking.created_at.toLocaleDateString()}
              </p>
            </div>
            <SessionStatusControls
              sessionId={booking.id}
              currentStatus={booking.status}
            />
          </div>
        );
      })}
    </div>
  );
}
