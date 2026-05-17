import Link from "next/link";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { serializeListing } from "@/lib/serialize";

export default async function TutorDashboardPage() {
  const session = await getSession();
  if (!session || session.role !== "tutor") redirect("/login");

  const [listings, sessions] = await Promise.all([
    prisma.tutor_listings.findMany({
      where: { tutor_id: session.id },
      orderBy: { created_at: "desc" },
    }),
    prisma.tutoring_sessions.findMany({
      where: { tutor_id: session.id },
      include: {
        student: { select: { id: true, full_name: true } },
        listing: { select: { subject_name: true } },
      },
      orderBy: { created_at: "desc" },
      take: 10,
    }),
  ]);

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="display-title text-3xl">Tutor Dashboard</h1>
          <p className="mt-2 text-ink-muted">
            Manage your listings and session requests.
          </p>
        </div>
        <Link
          href="/tutor/listings/new"
          className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-hover"
        >
          New listing
        </Link>
      </div>

      <section className="space-y-4">
        <h2 className="display-title text-xl">Your listings</h2>
        {listings.length === 0 ? (
          <p className="text-ink-muted">No listings yet.</p>
        ) : (
          <div className="space-y-3">
            {listings.map((listing) => {
              const data = serializeListing(listing);
              return (
                <div
                  key={listing.id}
                  className="panel-surface flex flex-wrap items-center justify-between gap-3 p-4"
                >
                  <div>
                    <p className="font-medium">{data.subject_name}</p>
                    <p className="text-sm text-ink-muted capitalize">
                      {data.status}
                      {data.rate_per_hour != null && ` · ₱${data.rate_per_hour}/hr`}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3 text-sm">
                    <Link
                      href={`/tutor/listings/${listing.id}/bookings`}
                      className="text-brand hover:underline"
                    >
                      Bookings
                    </Link>
                    <Link
                      href={`/tutor/listings/${listing.id}/edit`}
                      className="text-brand hover:underline"
                    >
                      Edit
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="display-title text-xl">Recent session requests</h2>
          <Link
            href="/tutor/sessions"
            className="text-sm text-brand hover:underline"
          >
            View all sessions →
          </Link>
        </div>
        {sessions.length === 0 ? (
          <p className="text-ink-muted">No session requests yet.</p>
        ) : (
          <div className="space-y-3">
            {sessions.map((s) => (
              <Link
                key={s.id}
                href={`/tutor/sessions/${s.id}`}
                className="panel-surface flex flex-wrap items-center justify-between gap-3 p-4 transition-colors hover:border-brand"
              >
                <div>
                  <p className="font-medium">{s.listing.subject_name}</p>
                  <p className="text-sm text-ink-muted">
                    Student: {s.student.full_name}
                    {s.session_date &&
                      ` · ${s.session_date.toLocaleDateString()}`}
                  </p>
                  <p className="mt-1 text-xs text-brand">
                    Open to manage all students on this listing
                  </p>
                </div>
                <span className="rounded-full bg-brand-light px-3 py-1 text-xs font-medium capitalize text-brand">
                  {s.status}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
