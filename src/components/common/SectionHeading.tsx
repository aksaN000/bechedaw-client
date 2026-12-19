import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function SectionHeading({ eyebrow, title, text, href, linkLabel = "See all" }: { eyebrow?: string; title: string; text?: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        {eyebrow && <p className="mb-2 text-xs font-semibold tracking-[0.18em] text-primary uppercase">{eyebrow}</p>}
        <h2 className="font-heading text-3xl font-semibold md:text-4xl">{title}</h2>
        {text && <p className="mt-2 text-muted-foreground">{text}</p>}
      </div>
      {href && (
        <Link href={href} className="group flex items-center gap-1.5 text-sm font-semibold text-primary">
          {linkLabel} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}
