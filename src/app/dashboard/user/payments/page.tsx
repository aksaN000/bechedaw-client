import { PaymentsTable } from "@/components/account/PaymentsTable";
import { PageTitle } from "@/components/dashboard/ui";

export default function UserPaymentsPage() {
  return (
    <>
      <PageTitle title="Payments" text="Every card payment and refund on your account." />
      <PaymentsTable endpoint="/payments/mine" orderBase="/dashboard/user/orders" paidLabel="Total paid" />
    </>
  );
}
