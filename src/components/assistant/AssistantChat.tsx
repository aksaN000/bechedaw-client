"use client";

import { ArrowUp, Bot, Loader2, RotateCcw, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ConditionBadge } from "@/components/listing/ConditionBadge";
import { PriceTag } from "@/components/listing/PriceTag";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { AssistantCard, AssistantReply } from "@/lib/types";
import { cn } from "@/lib/utils";

type Message = { role: "user" | "model"; text: string; cards?: AssistantCard[]; next?: string[]; failed?: boolean };

const STARTERS = ["A laptop for university under 20,000 taka", "Furniture for a small flat in Dhaka", "What does 'like new' mean?", "How do refunds work?", "How do I start selling?"];

function Card({ card }: { card: AssistantCard }) {
  return (
    <Link href={`/listings/${card.id}`} className="flex gap-3 rounded-xl border bg-card p-2.5 transition-colors hover:border-primary">
      <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted">{card.image && <Image src={card.image} alt="" fill sizes="80px" className="object-cover" />}</div>
      <div className="min-w-0 flex-1 space-y-1">
        <p className="line-clamp-2 text-sm font-semibold">{card.title}</p>
        <ConditionBadge condition={card.condition} />
        <div className="flex items-center justify-between gap-2">
          <PriceTag price={card.price} previous={card.previousPrice} />
          <span className="truncate text-xs text-muted-foreground">{card.location.split(",")[0]}</span>
        </div>
      </div>
    </Link>
  );
}

export function AssistantChat() {
  const params = useSearchParams();
  const listingId = params.get("listing");
  const firstQuestion = params.get("q");
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);
  const asked = useRef(false);

  async function ask(question: string) {
    const clean = question.trim();
    if (!clean || busy) return;
    const history = [...messages.filter((message) => !message.failed), { role: "user" as const, text: clean }];
    setMessages(history);
    setText("");
    setBusy(true);
    try {
      const { data } = await api<AssistantReply>("/assistant", { method: "POST", body: { messages: history.slice(-12).map(({ role, text: body }) => ({ role, text: body.slice(0, 800) })), listingId } });
      setMessages((list) => [...list, { role: "model", text: data.reply, cards: data.cards, next: data.next }]);
    } catch (error) {
      setMessages((list) => [...list, { role: "model", text: (error as Error).message, failed: true }]);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    const opening = firstQuestion ?? (listingId ? "Tell me about this listing. Is the price fair, and what should I check before buying?" : null);
    if (asked.current || !opening) return;
    const timer = setTimeout(() => {
      asked.current = true;
      ask(opening);
    }, 0);
    return () => clearTimeout(timer);
  });

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy]);

  const last = messages.at(-1);
  return (
    <div className="container-page flex max-w-3xl flex-col py-8">
      <div className="mb-6 flex items-center gap-3">
        <span className="grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground">
          <Bot className="size-6" />
        </span>
        <div className="flex-1">
          <h1 className="font-heading text-2xl font-semibold md:text-3xl">Bechedaw Assistant</h1>
          <p className="text-sm text-muted-foreground">Finds real listings that are live right now, and answers questions about buying, selling and payments.</p>
        </div>
        {messages.length > 0 && (
          <Button variant="ghost" size="sm" onClick={() => setMessages([])} disabled={busy}>
            <RotateCcw /> New chat
          </Button>
        )}
      </div>
      <div className="min-h-[50vh] flex-1 space-y-5 rounded-2xl border bg-card p-4 md:p-6">
        {messages.length === 0 && !busy && (
          <div className="flex flex-col items-center py-10 text-center">
            <Sparkles className="size-8 text-marigold" />
            <p className="mt-3 font-semibold">What are you looking for?</p>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">Describe it in your own words, with a budget or a city if you like.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {STARTERS.map((starter) => (
                <button key={starter} type="button" onClick={() => ask(starter)} className="rounded-full border px-3.5 py-1.5 text-sm transition-colors hover:border-primary hover:bg-accent">
                  {starter}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((message, index) => (
          <div key={index} className={cn("flex", message.role === "user" ? "justify-end" : "justify-start")}>
            <div className={cn("max-w-[88%] space-y-3", message.role === "user" && "max-w-[80%]")}>
              <div
                className={cn(
                  "rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-line",
                  message.role === "user" ? "rounded-br-sm bg-primary text-primary-foreground" : message.failed ? "rounded-bl-sm bg-destructive/10 text-destructive" : "rounded-bl-sm bg-muted",
                )}
              >
                {message.text}
              </div>
              {message.cards && message.cards.length > 0 && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {message.cards.map((card) => (
                    <Card key={card.id} card={card} />
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {busy && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
            <Loader2 className="size-4 animate-spin" /> Looking through the listings...
          </div>
        )}
        {!busy && last?.role === "model" && last.next && last.next.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {last.next.map((suggestion) => (
              <button key={suggestion} type="button" onClick={() => ask(suggestion)} className="rounded-full border border-primary/30 px-3 py-1 text-sm text-primary transition-colors hover:bg-accent">
                {suggestion}
              </button>
            ))}
          </div>
        )}
        <div ref={bottom} />
      </div>
      <form
        className="sticky bottom-4 mt-4 flex items-end gap-2 rounded-2xl border bg-card p-2 shadow-card"
        onSubmit={(event) => {
          event.preventDefault();
          ask(text);
        }}
      >
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              ask(text);
            }
          }}
          rows={1}
          maxLength={800}
          placeholder="Ask about an item, a price, or how Bechedaw works"
          aria-label="Your question"
          className="max-h-36 min-h-10 flex-1 resize-none bg-transparent px-3 py-2 text-sm outline-none"
        />
        <Button type="submit" size="icon" disabled={busy || !text.trim()} aria-label="Send">
          <ArrowUp />
        </Button>
      </form>
      <p className="mt-2 text-center text-xs text-muted-foreground">The assistant only shows listings from Bechedaw. Always check the listing page before you buy.</p>
    </div>
  );
}
