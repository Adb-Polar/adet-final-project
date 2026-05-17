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
                  tutor_profiles: { course: { contains: course } },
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
        <h1 className="display-title text-3xl">Find a Tutor</h1>
        <p className="mt-2 text-ink-muted">
          Browse peer tutors by subject or course at Bicol University.
        </p>
      </div>

      <Suspense fallback={null}>
        <ListingSearch />
      </Suspense>

      {listings.length === 0 ? (
        <p className="text-center text-ink-muted py-12">
          No tutors found. Try a different search.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {listings.map((listing) => {
            const data = serializeListing(listing);
            const profile = listing.tutor.tutor_profiles;
            return (
              <Link
                key={listing.id}
                href={`/tutors/${listing.id}`}
                className="block card-surface p-5 hover:border-brand transition-colors"
              >
                <h2 className="text-lg font-semibold">{data.subject_name}</h2>
                {data.course_code && (
                  <p className="text-sm text-brand mt-1">{data.course_code}</p>
                )}
                <p className="mt-2 text-sm text-ink-muted line-clamp-2">
                  {data.description || "No description provided."}
                </p>
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className="font-medium">{listing.tutor.full_name}</span>
                  {data.rate_per_hour != null && (
                    <span className="text-ink-muted">
                      ₱{data.rate_per_hour}/hr
                    </span>
                  )}
                </div>
                {profile?.course && (
                  <p className="mt-1 text-xs text-ink-muted">{profile.course}</p>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
