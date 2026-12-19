import { SellerApplication } from "@/components/account/SellerApplication";
import { PageTitle } from "@/components/dashboard/ui";
import { SellerOverview } from "@/components/overview/SellerOverview";
import { currentUser } from "@/lib/session";

export default async function SellerDashboardPage() {
  const user = await currentUser();
  if (user?.sellerStatus === "approved") return <SellerOverview />;
  return (
    <>
      <PageTitle title="Your seller application" text="Your account can buy as usual. Listing opens once an admin approves your shop." />
      <SellerApplication approvedHref="/dashboard/seller" />
    </>
  );
}
