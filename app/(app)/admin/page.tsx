import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { SessionStatusSelect } from "@/components/SessionStatusSelect";

export default async function AdminPage() {
  const session = await getSession();
  if (!session || session.role !== "admin") redirect("/login");

  const [stats, users, listings, sessions] = await Promise.all([
    Promise.all([
      prisma.users.count(),
      prisma.tutor_listings.count(),
      prisma.tutoring_sessions.count(),
    ]).then(([users, listings, sessions]) => ({ users, listings, sessions })),
    prisma.users.findMany({
      select: {
        id: true,
        full_name: true,
        email: true,
        role: true,
        created_at: true,
      },
      orderBy: { created_at: "desc" },
      take: 20,
    }),
    prisma.tutor_listings.findMany({
      include: {
        tutor: { select: { full_name: true } },
      },
      orderBy: { created_at: "desc" },
      take: 20,
    }),
    prisma.tutoring_sessions.findMany({
      include: {
        student: { select: { full_name: true } },
        tutor: { select: { full_name: true } },
        listing: { select: { subject_name: true } },
      },
      orderBy: { created_at: "desc" },
      take: 20,
    }),
  ]);

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Monitor users, listings, and tutoring sessions.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Users" value={stats.users} />
        <StatCard label="Listings" value={stats.listings} />
        <StatCard label="Sessions" value={stats.sessions} />
      </div>

      <AdminSection title="Registered users">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-800 text-left">
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Email</th>
                <th className="py-2">Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-gray-100 dark:border-gray-900">
                  <td className="py-2 pr-4">{u.full_name}</td>
                  <td className="py-2 pr-4">{u.email}</td>
                  <td className="py-2 capitalize">{u.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminSection>

      <AdminSection title="Tutor listings">
        <ul className="space-y-2 text-sm">
          {listings.map((l) => (
            <li key={l.id} className="flex justify-between gap-4">
              <span>
                {l.subject_name} — {l.tutor.full_name}
              </span>
              <span className="text-gray-500 capitalize">{l.status}</span>
            </li>
          ))}
        </ul>
      </AdminSection>

      <AdminSection title="Tutoring sessions">
        <div className="space-y-3">
          {sessions.map((s) => (
            <div
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 dark:border-gray-800 p-3 text-sm"
            >
              <div>
                <p className="font-medium">{s.listing.subject_name}</p>
                <p className="text-gray-500">
                  {s.student.full_name} → {s.tutor.full_name}
                </p>
              </div>
              <SessionStatusSelect sessionId={s.id} currentStatus={s.status} />
            </div>
          ))}
        </div>
      </AdminSection>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-800 p-5">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-1 text-3xl font-bold">{value}</p>
    </div>
  );
}

function AdminSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className="rounded-xl border border-gray-200 dark:border-gray-800 p-4">
        {children}
      </div>
    </section>
  );
}
