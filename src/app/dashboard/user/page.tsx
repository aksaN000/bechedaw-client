import { BuyerOverview } from "@/components/overview/BuyerOverview";

export default function UserDashboardPage() {
  return <BuyerOverview ordersHref="/dashboard/user/orders" wishlistHref="/dashboard/user/wishlist" />;
}
