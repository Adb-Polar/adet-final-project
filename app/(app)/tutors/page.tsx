import Link from "next/link";
import { Suspense } from "react";
import prisma from "@/lib/prisma";
import { serializeListing } from "@/lib/serialize";
import { ListingSearch } from "@/components/ListingSearch";

type PageProps = {
  searchParams: Promise<{ subject?: string; course?: string }>;
};

export default async function TutorsPage({ searchParams }: PageProps) {
  const { subject, course } = await searchParams;

  const listings = await prisma.tutor_listings.findMany({
    where: {
      status: "active",
      ...(subject ? { subject_name: { contains: subject } } : {}),
      ...(course
        ? {
            OR: [
              { course_code: { contains: course } },
              {
                tutor: {
                  tutor_profiles: {
                    some: { course: { contains: course } },
                  },
                },
              },
            ],
          }
        : {}),
    },
    include: {
      tutor: {
        select: {
          id: true,
          full_name: true,
          tutor_profiles: true,
        },
      },
    },
    orderBy: { created_at: "desc" },
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Find a Tutor</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Browse peer tutors by subject or course at Bicol University.
        </p>
      </div>

      <Suspense fallback={null}>
        <ListingSearch />
      </Suspense>

      {listings.length === 0 ? (
        <p className="text-center text-gray-500 py-12">
          No tutors found. Try a different search.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {listings.map((listing) => {
            const data = serializeListing(listing);
            const profile = listing.tutor.tutor_profiles[0];
            return (
              <Link
                key={listing.id}
                href={`/tutors/${listing.id}`}
                className="block rounded-xl border border-gray-200 dark:border-gray-800 p-5 hover:border-blue-500 transition-colors"
              >
                <h2 className="text-lg font-semibold">{data.subject_name}</h2>
                {data.course_code && (
                  <p className="text-sm text-blue-600 mt-1">{data.course_code}</p>
                )}
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                  {data.description || "No description provided."}
                </p>
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className="font-medium">{listing.tutor.full_name}</span>
                  {data.rate_per_hour != null && (
                    <span className="text-gray-500">
                      ₱{data.rate_per_hour}/hr
                    </span>
                  )}
                </div>
                {profile?.course && (
                  <p className="mt-1 text-xs text-gray-500">{profile.course}</p>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
