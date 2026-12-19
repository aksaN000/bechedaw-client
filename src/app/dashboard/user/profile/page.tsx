import { ProfileForm } from "@/components/account/ProfileForm";
import { PageTitle } from "@/components/dashboard/ui";

export default function UserProfilePage() {
  return (
    <>
      <PageTitle title="Profile" text="Your name, photo and contact details." />
      <ProfileForm />
    </>
  );
}
