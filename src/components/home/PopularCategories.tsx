import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { SectionHeading } from "@/components/common/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import type { Category } from "@/lib/types";

export function PopularCategories({ categories }: { categories: Category[] }) {
  if (!categories.length) return null;
  return (
    <section className="border-y bg-card py-20">
      <div className="container-page">
        <SectionHeading eyebrow="Popular categories" title="What people are trading this week" href="/categories" linkLabel="All categories" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {categories.slice(0, 6).map((category, index) => (
            <Reveal key={category._id} delay={index * 0.05}>
              <Link href={`/listings?category=${category.slug}`} className="group relative block aspect-[3/4] overflow-hidden rounded-xl bg-muted">
                {category.image && <Image src={category.image} alt="" fill sizes="(min-width: 1024px) 16vw, 45vw" className="object-cover transition-transform duration-500 group-hover:scale-110" />}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 text-white">
                  <div>
                    <h3 className="font-semibold">{category.name}</h3>
                    <p className="text-xs text-white/80">{category.listingCount ?? 0} live</p>
                  </div>
                  <ArrowUpRight className="size-5 opacity-0 transition-opacity group-hover:opacity-100" />
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
