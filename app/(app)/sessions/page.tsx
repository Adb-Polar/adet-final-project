import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function StudentSessionsPage() {
  const session = await getSession();
  if (!session || session.role !== "student") {
    redirect("/login");
  }

  const sessions = await prisma.tutoring_sessions.findMany({
    where: { student_id: session.id },
    include: {
      tutor: { select: { full_name: true } },
      listing: { select: { subject_name: true, course_code: true } },
    },
    orderBy: { created_at: "desc" },
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">My Sessions</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Track your tutoring session requests.
        </p>
      </div>

      {sessions.length === 0 ? (
        <p className="text-gray-500">You have not requested any sessions yet.</p>
      ) : (
        <div className="space-y-4">
          {sessions.map((s) => (
            <article
              key={s.id}
              className="rounded-xl border border-gray-200 dark:border-gray-800 p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="font-semibold">{s.listing.subject_name}</h2>
                  <p className="text-sm text-gray-600">
                    Tutor: {s.tutor.full_name}
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
                    s.status === "approved"
                      ? "bg-green-100 text-green-800"
                      : s.status === "cancelled"
                        ? "bg-red-100 text-red-800"
                        : "bg-yellow-100 text-yellow-800"
                  }`}
                >
                  {s.status}
                </span>
              </div>
              {s.session_date && (
                <p className="mt-2 text-sm text-gray-500">
                  Date: {s.session_date.toLocaleDateString()}
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
