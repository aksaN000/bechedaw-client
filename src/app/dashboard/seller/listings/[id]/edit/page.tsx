import { PageTitle } from "@/components/dashboard/ui";
import { EditListing } from "@/components/seller/EditListing";
import { requireApprovedSeller } from "@/lib/session";

export default async function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  await requireApprovedSeller();
  const { id } = await params;
  return (
    <>
      <PageTitle title="Edit listing" text="A lower price stays live. Changes to photos or details go back for a quick review." />
      <EditListing id={id} />
    </>
  );
}
