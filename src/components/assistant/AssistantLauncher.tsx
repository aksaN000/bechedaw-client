"use client";

import { Expand, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { askAssistant, setAssistantAttached, useAssistantSeeing } from "@/lib/assistant";
import { AssistantChat } from "./AssistantChat";

const HIDDEN = ["/assistant", "/checkout", "/login", "/register"];
const TIP_KEY = "bechedaw-assistant-sees-tip";

export function AssistantLauncher() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const listing = pathname.match(/^\/listings\/([a-f\d]{24})$/i)?.[1] ?? null;
  const { item, attached } = useAssistantSeeing();
  const seeing = item && item.id === listing ? item : null;
  const askingAbout = seeing && attached ? listing : null;
  const [tipSeen, setTipSeen] = useState(() => typeof window !== "undefined" && localStorage.getItem(TIP_KEY) === "seen");
  const dismissTip = () => {
    localStorage.setItem(TIP_KEY, "seen");
    setTipSeen(true);
  };

  useEffect(() => {
    const onOpen = (event: Event) => {
      setOpen(true);
      setAssistantAttached(true);
      const question = (event as CustomEvent<string | null>).detail;
      if (question) askAssistant(question, listing);
    };
    window.addEventListener("assistant:open", onOpen);
    return () => window.removeEventListener("assistant:open", onOpen);
  }, [listing]);

  if (HIDDEN.some((prefix) => pathname.startsWith(prefix))) return null;

  return (
    <Sheet
      modal={false}
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) dismissTip();
      }}
    >
      {seeing && !tipSeen && !open && (
        <div role="status" className="fixed right-4 bottom-36 z-40 w-72 rounded-2xl border bg-card p-4 text-sm shadow-lg motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 sm:right-6 sm:bottom-24">
          <button type="button" onClick={dismissTip} aria-label="Dismiss tip" className="absolute top-2 right-2 rounded-md p-1 text-muted-foreground hover:text-foreground">
            <X className="size-3.5" />
          </button>
          <p className="flex items-center gap-1.5 font-semibold">
            <Sparkles className="size-4 text-sand-ink" aria-hidden /> The assistant can see this item
          </p>
          <p className="mt-1 pr-3 text-muted-foreground">Ask if the price is fair, what to check before buying, or for similar items.</p>
        </div>
      )}
      <SheetTrigger
        aria-label="Ask the assistant"
        className="group fixed right-4 bottom-20 z-40 flex size-12 items-center justify-center gap-2 rounded-full bg-primary text-sm font-semibold text-primary-foreground shadow-lg ring-4 ring-background transition-all hover:-translate-y-0.5 hover:shadow-xl sm:right-6 sm:bottom-6 sm:size-auto sm:px-4 sm:py-3"
      >
        <span className="absolute inset-0 rounded-full bg-primary/40 motion-safe:animate-ping" style={{ animationIterationCount: 3 }} aria-hidden />
        <Sparkles className="relative size-5 text-sand transition-transform group-hover:rotate-12 sm:size-4" aria-hidden />
        <span className="relative hidden sm:inline">Ask the assistant</span>
      </SheetTrigger>
      <SheetContent side="right" showOverlay={false} onInteractOutside={(event) => event.preventDefault()} className="flex w-full flex-col gap-0 p-0 shadow-2xl sm:max-w-md">
        <SheetHeader className="border-b px-5 py-4">
          <SheetTitle className="flex items-center gap-2 font-heading text-xl">
            <Sparkles className="size-5 text-sand-ink" aria-hidden /> Bechedaw Assistant
          </SheetTitle>
          <SheetDescription>{seeing ? (attached ? "Asking about the item you are viewing. Take it off below to ask about anything else." : "Ask anything, or add the item you are viewing below to ask about it.") : "Tell it what you need, your budget and your city, or ask how buying and selling work."}</SheetDescription>
          <Link href={listing ? `/assistant?listing=${listing}` : "/assistant"} onClick={() => setOpen(false)} className="flex w-fit items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
            <Expand className="size-3.5" aria-hidden /> Open the full page
          </Link>
        </SheetHeader>
        <div className="flex min-h-0 flex-1 flex-col p-4">
          <AssistantChat variant="panel" listingId={askingAbout} attachment={seeing ? { item: seeing, attached } : null} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
