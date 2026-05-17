import { ListingForm } from "@/components/ListingForm";

export default function NewListingPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Create listing</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Add a subject or course you can tutor.
        </p>
      </div>
      <ListingForm />
    </div>
  );
}
