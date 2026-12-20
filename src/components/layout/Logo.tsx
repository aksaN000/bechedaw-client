import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden className={cn("size-9", className)}>
      <path d="M6 9.5A3.5 3.5 0 0 1 9.5 6h14.1a3.5 3.5 0 0 1 2.5 1l9.4 9.5a3.5 3.5 0 0 1 0 4.9l-14 14a3.5 3.5 0 0 1-4.9 0L7 25.9a3.5 3.5 0 0 1-1-2.5Z" className={inverted ? "fill-white" : "fill-primary"} />
      <circle cx="13" cy="13" r="2.6" className="fill-shapla" />
      <path d="M17.5 15v13.5M17.5 22.3c0-2.6 1.9-4.3 4.2-4.3s4 1.8 4 4.4-1.8 4.4-4.1 4.4-4.1-1.8-4.1-4.5Z" fill="none" strokeWidth="2.6" strokeLinecap="round" className={inverted ? "stroke-[#2e3287]" : "stroke-primary-foreground"} />
    </svg>
  );
}

export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2 font-heading text-xl font-semibold tracking-tight", className)} aria-label="Bechedaw.com home">
      <LogoMark inverted={inverted} />
      <span>
        Bechedaw<span className={inverted ? "text-shapla" : "text-shapla-ink"}>.com</span>
      </span>
    </Link>
  );
}
