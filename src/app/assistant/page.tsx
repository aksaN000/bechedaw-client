import type { Metadata } from "next";
import { AssistantChat } from "@/components/assistant/AssistantChat";

export const metadata: Metadata = { title: "Shopping assistant", description: "Describe what you need and Bechedaw Assistant finds real, live listings that fit your budget." };

export default async function AssistantPage({ searchParams }: { searchParams: Promise<{ listing?: string; q?: string }> }) {
  const { listing, q } = await searchParams;
  return <AssistantChat listingId={listing && /^[a-f\d]{24}$/i.test(listing) ? listing : null} firstQuestion={q?.slice(0, 300) ?? null} />;
}
