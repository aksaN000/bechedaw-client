import { MyListings } from "@/components/seller/MyListings";
import { requireApprovedSeller } from "@/lib/session";

export default async function SellerListingsPage() {
  await requireApprovedSeller();
  return <MyListings />;
}
