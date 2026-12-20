"use client";

import { ArrowUp, Bot, Plus, RotateCcw, Sparkles, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ConditionBadge } from "@/components/listing/ConditionBadge";
import { PriceTag } from "@/components/listing/PriceTag";
import { Button } from "@/components/ui/button";
import { askAssistant, type AssistantItem, clearAssistant, setAssistantAttached, useAssistant } from "@/lib/assistant";
import type { AssistantCard } from "@/lib/types";
import { formatTaka } from "@/lib/format";
import { cn } from "@/lib/utils";

const LISTING_STARTERS = ["Is this a fair price?", "What should I check before buying?", "Show me similar items"];
const STARTERS = ["A laptop for university under 20,000 taka", "Furniture for a small flat in Dhaka", "What does 'like new' mean?", "How do refunds work?", "How do I start selling?"];

function Card({ card, delay }: { card: AssistantCard; delay: number }) {
  return (
    <Link href={`/listings/${card.id}`} style={{ animationDelay: `${delay}ms` }} className="chat-in flex gap-3 rounded-xl border bg-card p-2.5 transition-colors hover:border-primary">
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

function Typing() {
  return (
    <div className="chat-in flex w-fit items-center gap-2 rounded-2xl rounded-bl-sm bg-muted px-4 py-3" role="status" aria-label="The assistant is looking through the listings">
      {[0, 150, 300].map((delay) => (
        <span key={delay} className="typing-dot size-2 rounded-full bg-primary" style={{ animationDelay: `${delay}ms` }} />
      ))}
      <span className="ml-1 text-xs text-muted-foreground">Looking through the listings</span>
    </div>
  );
}

export function AssistantChat({
  variant = "page",
  listingId = null,
  firstQuestion = null,
  attachment = null,
}: {
  variant?: "page" | "panel";
  listingId?: string | null;
  firstQuestion?: string | null;
  attachment?: { item: AssistantItem; attached: boolean } | null;
}) {
  const { messages, busy } = useAssistant();
  const [text, setText] = useState("");
  const bottom = useRef<HTMLDivElement>(null);
  const asked = useRef(false);
  const panel = variant === "panel";
  const ask = (question: string) => {
    setText("");
    askAssistant(question, listingId);
  };

  useEffect(() => {
    const opening = firstQuestion ?? (listingId && !panel ? "Tell me about this listing. Is the price fair, and what should I check before buying?" : null);
    if (asked.current || !opening || (!firstQuestion && messages.length > 0)) return;
    const timer = setTimeout(() => {
      asked.current = true;
      askAssistant(opening, listingId);
    }, 0);
    return () => clearTimeout(timer);
  });

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy]);

  const last = messages.at(-1);
  const starters = (listingId ? LISTING_STARTERS : STARTERS).slice(0, panel ? 3 : 5);
  const thread = (
    <div className={cn("space-y-5", panel ? "min-h-0 flex-1 overflow-y-auto pr-1" : "min-h-[50vh] flex-1 rounded-2xl border bg-card p-4 md:p-6")}>
      {messages.length === 0 && !busy && (
        <div className={cn("chat-in flex flex-col items-center text-center", panel ? "py-6" : "py-10")}>
          <span className="grid size-12 place-items-center rounded-full bg-sand/25">
            <Sparkles className="size-6 text-sand-ink" />
          </span>
          <p className="mt-3 font-semibold">{listingId ? "Ask about the item you're viewing" : "What are you looking for?"}</p>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">{listingId ? "The assistant can see this listing, its price and its seller." : "Describe it in your own words, with a budget or a city if you like."}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {starters.map((starter, index) => (
              <button key={starter} type="button" onClick={() => ask(starter)} style={{ animationDelay: `${80 + index * 60}ms` }} className="chat-in rounded-full border px-3.5 py-1.5 text-sm transition-colors hover:border-primary hover:bg-accent">
                {starter}
              </button>
            ))}
          </div>
        </div>
      )}
      {messages.length === 0 && !busy && !listingId && !attachment && (
        <p className="chat-in mx-auto max-w-sm text-center text-xs text-muted-foreground">Open the assistant from any listing and it can see that item, so you can simply ask &ldquo;is this a fair price?&rdquo;</p>
      )}
      {messages.map((message, index) => (
        <div key={index} className={cn("chat-in flex", message.role === "user" ? "justify-end" : "justify-start")}>
          <div className={cn("max-w-[88%] space-y-3", message.role === "user" && "max-w-[80%]")}>
            <div
              className={cn(
                "rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-line",
                message.role === "user" ? "rounded-br-sm bg-primary text-primary-foreground" : message.failed ? "rounded-bl-sm bg-destructive/10 text-destructive" : "rounded-bl-sm bg-muted",
              )}
            >
              {message.about && (
                <Link href={`/listings/${message.about.id}`} className="mb-2 flex items-center gap-2.5 rounded-xl bg-primary-foreground/15 p-1.5 pr-3 transition-colors hover:bg-primary-foreground/25">
                  {message.about.image && (
                    <span className="relative size-10 shrink-0 overflow-hidden rounded-lg">
                      <Image src={message.about.image} alt="" fill sizes="40px" className="object-cover" />
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-semibold">{message.about.title}</span>
                    <span className="block text-xs opacity-80">{formatTaka(message.about.price)}</span>
                  </span>
                </Link>
              )}
              {message.text}
            </div>
            {message.cards && message.cards.length > 0 && (
              <div className={cn("grid grid-cols-1 gap-2", !panel && "sm:grid-cols-2")}>
                {message.cards.map((card, position) => (
                  <Card key={card.id} card={card} delay={120 + position * 90} />
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
      {busy && <Typing />}
      {!busy && last?.role === "model" && last.next && last.next.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {last.next.slice(0, panel ? 2 : 3).map((suggestion, index) => (
            <button key={suggestion} type="button" onClick={() => ask(suggestion)} style={{ animationDelay: `${200 + index * 70}ms` }} className="chat-in rounded-full border border-primary/30 px-3 py-1 text-sm text-primary transition-colors hover:bg-accent">
              {suggestion}
            </button>
          ))}
        </div>
      )}
      <div ref={bottom} />
    </div>
  );

  const form = (
    <form
      className={cn("flex items-end gap-2 rounded-2xl border bg-card p-2", panel ? "mt-3" : "sticky bottom-4 mt-4 shadow-card")}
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
        placeholder={listingId ? "Ask about this item" : panel ? "Ask anything" : "Ask about an item, a price, or how Bechedaw works"}
        aria-label="Your question"
        className="field-sizing-content max-h-36 min-h-10 flex-1 resize-none bg-transparent px-3 py-2.5 text-sm leading-5 outline-none"
      />
      <Button type="submit" size="icon" disabled={busy || !text.trim()} aria-label="Send">
        <ArrowUp />
      </Button>
    </form>
  );

  const chip =
    attachment &&
    (attachment.attached ? (
      <div className="mt-3 flex items-center gap-2.5 self-start rounded-xl border bg-muted/40 p-1.5 text-sm">
        {attachment.item.image && (
          <span className="relative size-9 shrink-0 overflow-hidden rounded-lg bg-muted">
            <Image src={attachment.item.image} alt="" fill sizes="36px" className="object-cover" />
          </span>
        )}
        <span className="min-w-0">
          <span className="block text-xs text-muted-foreground">Asking about</span>
          <span className="block max-w-52 truncate font-medium">{attachment.item.title}</span>
        </span>
        <button type="button" onClick={() => setAssistantAttached(false)} aria-label="Ask without this item" title="Ask about something else" className="ml-1 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
          <X className="size-4" />
        </button>
      </div>
    ) : (
      <button type="button" onClick={() => setAssistantAttached(true)} className="mt-3 flex items-center gap-1.5 self-start rounded-full border border-dashed px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-primary">
        <Plus className="size-3.5" aria-hidden /> Ask about the item you&apos;re viewing
      </button>
    ));

  if (panel)
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        {thread}
        {chip}
        {form}
        <div className="mt-2 flex items-center justify-between gap-3 text-xs text-muted-foreground">
          <span>Only real listings on Bechedaw.</span>
          {messages.length > 0 && (
            <button type="button" onClick={clearAssistant} disabled={busy} className="hover:text-foreground">
              New chat
            </button>
          )}
        </div>
      </div>
    );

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
          <Button variant="ghost" size="sm" onClick={clearAssistant} disabled={busy}>
            <RotateCcw /> New chat
          </Button>
        )}
      </div>
      {thread}
      {form}
      <p className="mt-2 text-center text-xs text-muted-foreground">The assistant only shows listings from Bechedaw. Always check the listing page before you buy.</p>
    </div>
  );
}
