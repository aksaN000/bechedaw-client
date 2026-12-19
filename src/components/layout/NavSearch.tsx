"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function NavSearch({ className, onDone }: { className?: string; onDone?: () => void }) {
  const router = useRouter();
  const [text, setText] = useState("");

  return (
    <form
      role="search"
      className={cn("relative", className)}
      onSubmit={(event) => {
        event.preventDefault();
        const value = text.trim();
        router.push(value ? `/listings?search=${encodeURIComponent(value)}` : "/listings");
        onDone?.();
      }}
    >
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Search phones, sofas, bicycles..."
        aria-label="Search listings"
        className="h-10 w-full rounded-full border border-input bg-card pr-4 pl-9 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
      />
    </form>
  );
}
