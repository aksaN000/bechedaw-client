import { SectionHeading } from "@/components/common/SectionHeading";
import { AssistantTeaser } from "@/components/home/AssistantTeaser";
import { Hero } from "@/components/home/Hero";
import { HowItWorks } from "@/components/home/HowItWorks";
import { ListingRow } from "@/components/home/ListingRow";
import { PopularCategories } from "@/components/home/PopularCategories";
import { SellCta } from "@/components/home/SellCta";
import { Testimonials } from "@/components/home/Testimonials";
import { WhyBechedaw } from "@/components/home/WhyBechedaw";
import { serverApi } from "@/lib/server-api";
import type { Category, Review } from "@/lib/types";

export default async function HomePage() {
  const [categories, reviews, stats] = await Promise.all([
    serverApi<Category[]>("/categories", 300),
    serverApi<Review[]>("/reviews/recent", 300),
    serverApi<{ live: number; sellers: number }>("/listings/stats", 300),
  ]);
  return (
    <>
      <Hero live={stats?.live ?? 0} sellers={stats?.sellers ?? 0} />
      <section className="container-page py-20">
        <SectionHeading eyebrow="Featured" title="Hand-picked by our team" text="Good condition, fair prices, and sellers with a track record." href="/listings?featured=true" />
        <ListingRow path="/listings?featured=true&limit=8" emptyTitle="No featured listings yet" emptyText="Our team picks standout listings every week. Browse everything in the meantime." />
      </section>
      <HowItWorks />
      <PopularCategories categories={categories ?? []} />
      <section className="container-page py-20">
        <SectionHeading eyebrow="Fresh today" title="Just listed near you" href="/listings" />
        <ListingRow path="/listings?limit=8&sort=newest" emptyTitle="Nothing listed yet" emptyText="Be the first to sell something on Bechedaw." />
      </section>
      <WhyBechedaw />
      <Testimonials reviews={reviews ?? []} />
      <AssistantTeaser />
      <SellCta />
    </>
  );
}
