import { OrderDetail } from "@/components/orders/OrderDetail";

export default async function UserOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OrderDetail id={id} backHref="/dashboard/user/orders" />;
}
