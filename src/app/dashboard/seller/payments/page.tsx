import { PaymentsTable } from "@/components/account/PaymentsTable";
import { PageTitle } from "@/components/dashboard/ui";
import { requireApprovedSeller } from "@/lib/session";

export default async function SellerPaymentsPage() {
  await requireApprovedSeller();
  return (
    <>
      <PageTitle title="Sales Payments" text="Card payments from buyers for your listings, and any refunds." />
      <PaymentsTable endpoint="/payments/sales" orderBase="/dashboard/seller/sales" paidLabel="Received" />
    </>
  );
}
