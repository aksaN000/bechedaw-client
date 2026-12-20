"use client";

import { ArrowUp, BadgeCheck, CreditCard, ScanSearch, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { openAssistant } from "@/lib/assistant";

const EXAMPLES = [
  "a used laptop for university under ৳20,000",
  "a baby cot near Mirpur",
  "a guitar for a beginner",
  "a reading table for a small room",
  "a bicycle for school in Chattogram",
];

const PROMISES = [
  { icon: BadgeCheck, label: "Verified sellers" },
  { icon: ScanSearch, label: "Checked listings" },
  { icon: CreditCard, label: "Paid by card" },
];

export function HeroWish() {
  const [text, setText] = useState("");
  const [example, setExample] = useState(0);
  const [typed, setTyped] = useState(0);
  const current = EXAMPLES[example];

  useEffect(() => {
    const timer = setTimeout(
      () => {
        if (typed < current.length) setTyped(typed + 1);
        else {
          setTyped(0);
          setExample((example + 1) % EXAMPLES.length);
        }
      },
      typed < current.length ? 45 : 2200,
    );
    return () => clearTimeout(timer);
  }, [typed, example, current]);

  const ask = () => openAssistant(text.trim() ? text.trim() : `I am looking for ${current}`);

  return (
    <div className="relative mx-auto w-full max-w-lg">
      <span className="absolute -top-10 left-12 h-12 w-px bg-sand-ink/50" aria-hidden />
      <form
        onSubmit={(event) => {
          event.preventDefault();
          ask();
        }}
        className="relative rounded-[1.75rem] bg-[#7b2340] p-6 pl-11 text-white shadow-2xl transition-transform duration-500 hover:rotate-0 sm:rotate-[-2deg] sm:p-9 sm:pl-14 dark:bg-[#5a1830] dark:ring-1 dark:ring-white/10"
      >
        <span className="absolute top-1/2 left-5 size-4 -translate-y-1/2 rounded-full bg-background ring-4 ring-sand/60" aria-hidden />
        <p className="flex items-center gap-2 text-sm font-semibold text-sand">
          <Sparkles className="size-4" aria-hidden /> Bechedaw Assistant
        </p>
        <label htmlFor="wish" className="mt-3 block font-heading text-3xl leading-tight font-semibold sm:text-4xl">
          What are you looking for?
        </label>
        <div className="mt-6 flex items-end gap-2 rounded-2xl bg-white/10 p-2 ring-1 ring-white/20 focus-within:ring-sand">
          <div className="relative min-w-0 flex-1">
            <input
              id="wish"
              value={text}
              onChange={(event) => setText(event.target.value)}
              maxLength={300}
              autoComplete="off"
              className="h-11 w-full bg-transparent px-3 text-base outline-none"
            />
            {!text && (
              <span className="pointer-events-none absolute inset-y-0 right-1 left-3 flex items-center overflow-hidden whitespace-nowrap text-base text-white/60" aria-hidden>
                {current.slice(0, typed)}
                <span className="ml-0.5 inline-block h-5 w-0.5 bg-sand motion-safe:animate-pulse" />
              </span>
            )}
          </div>
          <button type="submit" aria-label="Ask the assistant" className="grid size-11 shrink-0 place-items-center rounded-xl bg-sand text-sand-foreground transition-transform hover:scale-105">
            <ArrowUp className="size-5" />
          </button>
        </div>
        <p className="mt-4 text-sm text-white/70">Describe it in your own words. The assistant finds real listings near you, within your budget.</p>
      </form>
      <ul className="mt-8 flex flex-wrap justify-center gap-3">
        {PROMISES.map(({ icon: Icon, label }, index) => (
          <li key={label} className="tag-shape flex items-center gap-2 bg-card py-2 pr-4 pl-6 text-sm font-medium shadow-card dark:bg-secondary" style={{ rotate: `${(index - 1) * 2}deg` }}>
            <Icon className="size-4 text-primary" aria-hidden /> {label}
          </li>
        ))}
      </ul>
    </div>
  );
}
