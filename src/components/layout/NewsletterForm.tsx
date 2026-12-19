"use client";

import { Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  return (
    <form
      className="flex w-full max-w-md gap-2"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
          toast.error("Enter a valid email address");
          return;
        }
        toast.success("Thanks. You are on the list for the weekly picks.");
        setEmail("");
      }}
    >
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <input
        id="newsletter-email"
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="you@example.com"
        className="h-11 min-w-0 flex-1 rounded-lg border border-white/25 bg-white/10 px-4 text-sm text-white outline-none placeholder:text-white/60 focus-visible:border-marigold"
      />
      <button type="submit" className="flex h-11 items-center gap-2 rounded-lg bg-marigold px-4 text-sm font-semibold text-marigold-foreground transition-colors hover:bg-marigold/85">
        <Send className="size-4" /> Subscribe
      </button>
    </form>
  );
}
