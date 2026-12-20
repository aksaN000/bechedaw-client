import type { Metadata } from "next";
import { type Seller, SellerView } from "@/components/seller/SellerView";
import type { Page } from "@/lib/api";
import { serverApi } from "@/lib/server-api";
import type { Listing, Review } from "@/lib/types";

export const metadata: Metadata = { title: "Seller shop" };

export default async function SellerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const valid = /^[a-f\d]{24}$/i.test(id);
  const [seller, reviews, listings] = valid
    ? await Promise.all([
        serverApi<Seller>(`/users/sellers/${id}`, 60),
        serverApi<Page<Review>>(`/reviews/seller/${id}?limit=6`, 60),
        serverApi<Page<Listing>>(`/listings?seller=${id}&limit=8&page=1`, 30),
      ])
    : [null, null, null];
  return <SellerView id={id} initial={seller ? { seller, reviews, listings } : null} />;
}
