import { Store } from "lucide-react";
import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";

export function SellCta() {
  return (
    <section className="container-page pb-4">
      <Reveal>
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border-2 border-dashed border-primary/40 bg-accent/40 p-8 md:flex-row md:items-center md:p-10">
          <div>
            <h2 className="font-heading text-3xl font-semibold">That cupboard full of things you never use?</h2>
            <p className="mt-2 max-w-xl text-muted-foreground">Turn it into money. Open a verified shop for free, list in minutes, and get paid by card when it sells.</p>
          </div>
          <Button size="lg" className="h-12 px-6 text-base" asChild>
            <Link href="/register?as=sell">
              <Store /> Start selling
            </Link>
          </Button>
        </div>
      </Reveal>
    </section>
  );
}
