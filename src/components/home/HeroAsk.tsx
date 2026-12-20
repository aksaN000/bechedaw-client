"use client";

import { Sparkles } from "lucide-react";
import { openAssistant } from "@/lib/assistant";

export function HeroAsk({ question, label }: { question: string; label: string }) {
  return (
    <button
      type="button"
      onClick={() => openAssistant(question)}
      className="group absolute -bottom-5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full bg-primary py-2.5 pr-5 pl-3 text-primary-foreground shadow-xl ring-4 ring-background transition-transform hover:-translate-y-0.5"
    >
      <span className="grid size-7 place-items-center rounded-full bg-sand text-sand-foreground">
        <Sparkles className="size-4 transition-transform group-hover:rotate-12" aria-hidden />
      </span>
      <span className="text-sm">
        <span className="opacity-80">Ask: </span>
        <span className="font-semibold">&ldquo;{label}&rdquo;</span>
      </span>
    </button>
  );
}
