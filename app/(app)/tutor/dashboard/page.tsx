import Link from "next/link";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { serializeListing } from "@/lib/serialize";
import { SessionStatusSelect } from "@/components/SessionStatusSelect";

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
        student: { select: { full_name: true } },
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
          <h1 className="text-3xl font-bold">Tutor Dashboard</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Manage your listings and session requests.
          </p>
        </div>
        <Link
          href="/tutor/listings/new"
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
        >
          New listing
        </Link>
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Your listings</h2>
        {listings.length === 0 ? (
          <p className="text-gray-500">No listings yet.</p>
        ) : (
          <div className="space-y-3">
            {listings.map((listing) => {
              const data = serializeListing(listing);
              return (
                <div
                  key={listing.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 dark:border-gray-800 p-4"
                >
                  <div>
                    <p className="font-medium">{data.subject_name}</p>
                    <p className="text-sm text-gray-500 capitalize">
                      {data.status}
                      {data.rate_per_hour != null && ` · ₱${data.rate_per_hour}/hr`}
                    </p>
                  </div>
                  <Link
                    href={`/tutor/listings/${listing.id}/edit`}
                    className="text-sm text-blue-600 hover:underline"
                  >
                    Edit
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Recent session requests</h2>
        {sessions.length === 0 ? (
          <p className="text-gray-500">No session requests yet.</p>
        ) : (
          <div className="space-y-3">
            {sessions.map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 dark:border-gray-800 p-4"
              >
                <div>
                  <p className="font-medium">{s.listing.subject_name}</p>
                  <p className="text-sm text-gray-500">
                    Student: {s.student.full_name}
                    {s.session_date &&
                      ` · ${s.session_date.toLocaleDateString()}`}
                  </p>
                </div>
                <SessionStatusSelect
                  sessionId={s.id}
                  currentStatus={s.status}
                />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
