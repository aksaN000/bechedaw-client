import { PageTitle } from "@/components/dashboard/ui";
import { ListingForm } from "@/components/seller/ListingForm";
import { requireApprovedSeller } from "@/lib/session";

export default async function CreateListingPage() {
  await requireApprovedSeller();
  return (
    <>
      <PageTitle title="Create a listing" text="Clear photos and an honest description sell faster. Every listing is checked before it goes live." />
      <ListingForm />
    </>
  );
}
