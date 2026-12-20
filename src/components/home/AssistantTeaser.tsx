import { Bot, Sparkles } from "lucide-react";
import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";

const ASKS = ["A study table under 5,000 taka in Dhaka", "Which used phone is good for a student?", "How do refunds work?"];

export function AssistantTeaser() {
  return (
    <section className="container-page py-20">
      <Reveal>
        <div className="grid grid-cols-1 items-center gap-10 overflow-hidden rounded-2xl bg-[#0e5a43] p-8 text-white md:p-12 lg:grid-cols-2 dark:bg-[#143a2e]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">
              <Sparkles className="size-3.5 text-marigold" /> Bechedaw Assistant
            </p>
            <h2 className="mt-4 font-heading text-3xl font-semibold md:text-4xl">Tell it what you need. It searches the real listings.</h2>
            <p className="mt-3 text-white/80">The assistant only recommends listings that are live on Bechedaw right now, with their real prices. It also answers questions about buying, selling and payments.</p>
            <Button variant="marigold" size="lg" className="mt-6 h-12" asChild>
              <Link href="/assistant">
                <Bot /> Ask the assistant
              </Link>
            </Button>
          </div>
          <div className="space-y-3">
            {ASKS.map((ask, index) => (
              <Link key={ask} href={`/assistant?q=${encodeURIComponent(ask)}`} className={`block w-fit max-w-full rounded-2xl rounded-br-sm bg-white px-4 py-3 text-sm font-medium text-[#1b1f1d] shadow-lg transition-transform hover:-translate-y-0.5 ${index === 1 ? "ml-auto" : ""}`}>
                {ask}
              </Link>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
