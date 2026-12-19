import { OrderDetail } from "@/components/orders/OrderDetail";

export default async function PurchaseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OrderDetail id={id} backHref="/dashboard/seller/purchases" />;
}
