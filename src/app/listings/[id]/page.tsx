import type { Metadata } from "next";
import { ListingDetailView } from "@/components/details/ListingDetailView";

export const metadata: Metadata = { title: "Listing details" };

export default async function ListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ListingDetailView id={id} />;
}
