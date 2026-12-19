import { PaymentsTable } from "@/components/account/PaymentsTable";
import { PageTitle } from "@/components/dashboard/ui";

export default function TransactionsPage() {
  return (
    <>
      <PageTitle title="Transactions" text="Every payment and refund across the platform, verified with Stripe on the server." />
      <PaymentsTable endpoint="/payments/admin/all" orderBase="/dashboard/admin/orders" paidLabel="Platform revenue" showParties />
    </>
  );
}
