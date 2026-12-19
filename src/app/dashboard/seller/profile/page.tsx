import { ProfileForm } from "@/components/account/ProfileForm";
import { PageTitle } from "@/components/dashboard/ui";
import { currentUser } from "@/lib/session";

export default async function SellerProfilePage() {
  const user = await currentUser();
  const approved = user?.sellerStatus === "approved";
  return (
    <>
      <PageTitle title="Profile" text={approved ? "Your shop details and personal contact information." : "Your personal details. Shop details come from your seller application."} />
      <ProfileForm seller={approved} />
    </>
  );
}
