import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { TutorProfileForm } from "@/components/TutorProfileForm";

export default async function TutorProfilePage() {
  const session = await getSession();
  if (!session || session.role !== "tutor") redirect("/login");

  const profile = await prisma.tutor_profiles.findUnique({
    where: { user_id: session.id },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Tutor profile</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Help students learn more about you.
        </p>
      </div>
      <TutorProfileForm initial={profile} />
    </div>
  );
}
