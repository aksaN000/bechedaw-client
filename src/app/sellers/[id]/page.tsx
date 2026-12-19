import type { Metadata } from "next";
import { SellerView } from "@/components/seller/SellerView";

export const metadata: Metadata = { title: "Seller shop" };

export default async function SellerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SellerView id={id} />;
}
