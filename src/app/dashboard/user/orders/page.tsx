import { PageTitle } from "@/components/dashboard/ui";
import { OrdersTable } from "@/components/orders/OrdersTable";

export default function MyOrdersPage() {
  return (
    <>
      <PageTitle title="My Orders" text="Everything you have bought, with payment and delivery status. Open an order to track it, confirm delivery or leave a review." />
      <OrdersTable endpoint="/orders/mine" linkBase="/dashboard/user/orders" side="buyer" emptyText="When you buy something, it shows up here." />
    </>
  );
}
