import { ReviewsList } from "@/components/account/ReviewsList";
import { PageTitle } from "@/components/dashboard/ui";
import { requireApprovedSeller } from "@/lib/session";

export default async function SellerReviewsPage() {
  await requireApprovedSeller();
  return (
    <>
      <PageTitle title="Reviews" text="What buyers said after their orders arrived. These make up your shop rating." />
      <ReviewsList endpoint="/reviews/received" mine={false} />
    </>
  );
}
