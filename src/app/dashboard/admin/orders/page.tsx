import { PageTitle } from "@/components/dashboard/ui";
import { OrdersTable } from "@/components/orders/OrdersTable";

export default function AdminOrdersPage() {
  return (
    <>
      <PageTitle title="Orders" text="Every order on Bechedaw. Search by order ID, item, buyer or seller, and filter by status, payment and date." />
      <OrdersTable endpoint="/orders/admin/all" linkBase="/dashboard/admin/orders" side="admin" dates emptyText="Orders appear here once buyers start checking out." />
    </>
  );
}
