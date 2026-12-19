import { PageTitle } from "@/components/dashboard/ui";
import { OrdersTable } from "@/components/orders/OrdersTable";
import { requireApprovedSeller } from "@/lib/session";

export default async function SalesPage() {
  await requireApprovedSeller();
  return (
    <>
      <PageTitle title="My Sales" text="Paid orders for your listings. Open one to mark it shipped or delivered." />
      <OrdersTable endpoint="/orders/sales" linkBase="/dashboard/seller/sales" side="seller" emptyText="When someone buys from you, the order appears here." />
    </>
  );
}
