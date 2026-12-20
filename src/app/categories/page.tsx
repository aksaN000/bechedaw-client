import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EmptyState } from "@/components/common/EmptyState";
import { PageHeader } from "@/components/common/PageHeader";
import { Reveal } from "@/components/motion/Reveal";
import { serverApi } from "@/lib/server-api";
import type { Category } from "@/lib/types";

export const metadata: Metadata = { title: "Categories", description: "Electronics, furniture, vehicles, books, fashion, appliances and more, pre-owned and checked." };

export default async function CategoriesPage() {
  const categories = await serverApi<Category[]>("/categories", 120);
  return (
    <>
      <PageHeader eyebrow="Categories" title="Shop by category" text="Every category holds listings from verified sellers across Bangladesh, checked by our team before they go live." />
      <div className="container-page py-12">
        {!categories?.length ? (
          <EmptyState title="Categories could not load" text="Please refresh the page in a moment." />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category, index) => (
              <Reveal key={category._id} delay={(index % 3) * 0.06}>
                <Link href={`/categories/${category.slug}`} className="group flex h-full flex-col overflow-hidden rounded-xl border bg-card shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40">
                  <div className="relative aspect-[16/9] bg-muted">
                    {category.image && <Image src={category.image} alt="" fill sizes="(min-width: 1024px) 33vw, 50vw" className="object-cover" />}
                    <span className="absolute top-3 right-3 rounded-full bg-card/95 px-3 py-1 text-xs font-semibold">{category.listingCount ?? 0} live</span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="text-lg font-semibold">{category.name}</h2>
                    <p className="mt-1 flex-1 text-sm text-muted-foreground">{category.description}</p>
                    <span className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-primary">
                      Browse {category.name.toLowerCase()} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
