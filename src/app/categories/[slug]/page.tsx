import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryListings } from "@/components/category/CategoryListings";
import type { Page } from "@/lib/api";
import { serverApi } from "@/lib/server-api";
import type { Category, Listing } from "@/lib/types";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await serverApi<Category>(`/categories/${(await params).slug}`, 300);
  return { title: category?.name ?? "Category", description: category?.description };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const [category, listings] = await Promise.all([
    serverApi<Category>(`/categories/${slug}`, 300),
    serverApi<Page<Listing>>(`/listings?category=${encodeURIComponent(slug)}&sort=newest&page=1&limit=12`, 30),
  ]);
  if (!category || !category.isActive) notFound();
  return (
    <>
      <section className="relative overflow-hidden border-b bg-clay/60">
        <div className="container-page grid grid-cols-1 items-center gap-8 py-10 md:grid-cols-[1fr_320px]">
          <div>
            <nav className="mb-3 text-sm text-muted-foreground">
              <Link href="/categories" className="hover:text-primary">
                Categories
              </Link>{" "}
              / {category.name}
            </nav>
            <h1 className="font-heading text-4xl font-semibold md:text-5xl">{category.name}</h1>
            <p className="mt-3 max-w-xl text-muted-foreground md:text-lg">{category.description}</p>
          </div>
          {category.image && (
            <div className="relative hidden aspect-[4/3] overflow-hidden rounded-2xl border-4 border-card shadow-card md:block">
              <Image src={category.image} alt="" fill priority sizes="320px" className="object-cover" />
            </div>
          )}
        </div>
      </section>
      <CategoryListings slug={slug} initial={listings} />
    </>
  );
}
