import { SellerApplication } from "@/components/account/SellerApplication";
import { PageTitle } from "@/components/dashboard/ui";

export default function BecomeSellerPage() {
  return (
    <>
      <PageTitle title="Become a Seller" text="Open a verified shop on Bechedaw. It is free, and buyers pay you by card." />
      <SellerApplication approvedHref="/dashboard/seller" />
    </>
  );
}
