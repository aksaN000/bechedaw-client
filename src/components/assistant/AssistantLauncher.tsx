"use client";

import { Sparkles } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const HIDDEN = ["/assistant", "/checkout", "/login", "/register"];

export function AssistantLauncher() {
  const pathname = usePathname();
  if (HIDDEN.some((prefix) => pathname.startsWith(prefix))) return null;
  const listing = pathname.match(/^\/listings\/([a-f\d]{24})$/i)?.[1];
  return (
    <Link
      href={listing ? `/assistant?listing=${listing}` : "/assistant"}
      aria-label={listing ? "Ask the assistant about this item" : "Ask the assistant"}
      className="fixed right-4 bottom-20 z-40 flex size-12 items-center justify-center gap-2 rounded-full bg-primary text-sm font-semibold text-primary-foreground shadow-lg ring-4 ring-background transition-transform hover:scale-105 sm:right-6 sm:bottom-6 sm:size-auto sm:px-4 sm:py-3"
    >
      <Sparkles className="size-5 text-sand sm:size-4" aria-hidden />
      <span className="hidden sm:inline">{listing ? "Ask about this item" : "Ask the assistant"}</span>
    </Link>
  );
}
