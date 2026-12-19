import { redirect } from "next/navigation";
import { currentUser } from "@/lib/session";

export default async function OrderRedirect({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await currentUser();
  if (!user) redirect(`/login?redirect=/dashboard/orders/${id}`);
  if (user.role === "admin") redirect(`/dashboard/admin/orders/${id}`);
  redirect(user.role === "seller" ? `/dashboard/seller/purchases/${id}` : `/dashboard/user/orders/${id}`);
}
