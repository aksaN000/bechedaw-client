"use client";

import { usePathname } from "next/navigation";
import { AssistantLauncher } from "@/components/assistant/AssistantLauncher";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";

const BARE = ["/dashboard", "/receipt"];

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const bare = BARE.some((prefix) => pathname.startsWith(prefix));
  if (bare) return <>{children}</>;
  return (
    <>
      <Navbar />
      <main className="min-h-[60vh]">{children}</main>
      <Footer />
      <AssistantLauncher />
    </>
  );
}
