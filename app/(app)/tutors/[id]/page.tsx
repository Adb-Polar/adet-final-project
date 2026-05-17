import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { serializeListing } from "@/lib/serialize";
import { SessionRequestForm } from "@/components/SessionRequestForm";

type PageProps = { params: Promise<{ id: string }> };

export default async function TutorListingPage({ params }: PageProps) {
  const { id } = await params;
  const listingId = Number(id);

  if (Number.isNaN(listingId)) notFound();

  const listing = await prisma.tutor_listings.findUnique({
    where: { id: listingId },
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
  });

  if (!listing) notFound();

  const data = serializeListing(listing);
  const profile = listing.tutor.tutor_profiles[0];
  const session = await getSession();

  return (
    <div className="max-w-3xl space-y-8">
      <Link href="/tutors" className="text-sm text-blue-600 hover:underline">
        ← Back to listings
      </Link>

      <div>
        <h1 className="text-3xl font-bold">{data.subject_name}</h1>
        {data.course_code && (
          <p className="mt-1 text-blue-600">{data.course_code}</p>
        )}
        {data.rate_per_hour != null && (
          <p className="mt-2 text-lg text-gray-600">
            ₱{data.rate_per_hour} per hour
          </p>
        )}
      </div>

      <section className="rounded-xl border border-gray-200 dark:border-gray-800 p-5 space-y-3">
        <h2 className="font-semibold text-lg">About the tutor</h2>
        <p className="font-medium">{listing.tutor.full_name}</p>
        {profile?.course && (
          <p className="text-sm text-gray-600">
            Course: {profile.course}
            {profile.year_level ? ` · ${profile.year_level}` : ""}
          </p>
        )}
        {profile?.availability && (
          <p className="text-sm text-gray-600">
            Availability: {profile.availability}
          </p>
        )}
        {profile?.bio && (
          <p className="text-sm text-gray-600 dark:text-gray-400">{profile.bio}</p>
        )}
      </section>

      {data.description && (
        <section>
          <h2 className="font-semibold mb-2">Listing description</h2>
          <p className="text-gray-600 dark:text-gray-400">{data.description}</p>
        </section>
      )}

      {session?.role === "student" ? (
        <SessionRequestForm listingId={listing.id} />
      ) : session ? (
        <p className="text-sm text-gray-500">
          Only students can request tutoring sessions.
        </p>
      ) : (
        <p className="text-sm text-gray-500">
          <Link href="/login" className="text-blue-600 hover:underline">
            Sign in
          </Link>{" "}
          as a student to request a session.
        </p>
      )}
    </div>
  );
}
