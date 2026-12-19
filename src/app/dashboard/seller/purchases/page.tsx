import { PageTitle } from "@/components/dashboard/ui";
import { OrdersTable } from "@/components/orders/OrdersTable";

export default function PurchasesPage() {
  return (
    <>
      <PageTitle title="My Purchases" text="Things you bought as a buyer. Track delivery, confirm it arrived and leave a review." />
      <OrdersTable endpoint="/orders/mine" linkBase="/dashboard/seller/purchases" side="buyer" emptyText="When you buy something, it shows up here." />
    </>
  );
}
