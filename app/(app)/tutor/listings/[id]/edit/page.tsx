import { notFound, redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { serializeListing } from "@/lib/serialize";
import { ListingForm } from "@/components/ListingForm";

type PageProps = { params: Promise<{ id: string }> };

export default async function EditListingPage({ params }: PageProps) {
  const session = await getSession();
  if (!session || session.role !== "tutor") redirect("/login");

  const { id } = await params;
  const listingId = Number(id);
  if (Number.isNaN(listingId)) notFound();

  const listing = await prisma.tutor_listings.findUnique({
    where: { id: listingId },
  });

  if (!listing || listing.tutor_id !== session.id) notFound();

  const data = serializeListing(listing);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Edit listing</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Update your tutor listing details.
        </p>
      </div>
      <ListingForm
        initial={{
          id: listing.id,
          subject_name: data.subject_name,
          course_code: data.course_code,
          description: data.description,
          rate_per_hour: data.rate_per_hour,
          status: data.status,
        }}
      />
    </div>
  );
}
