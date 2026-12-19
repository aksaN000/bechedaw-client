import type { Metadata } from "next";
import { Suspense } from "react";
import { AssistantChat } from "@/components/assistant/AssistantChat";

export const metadata: Metadata = { title: "Shopping assistant", description: "Describe what you need and Bechedaw Assistant finds real, live listings that fit your budget." };

export default function AssistantPage() {
  return (
    <Suspense>
      <AssistantChat />
    </Suspense>
  );
}
