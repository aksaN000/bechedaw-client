import { ReviewCard } from "@/components/common/ReviewCard";
import { SectionHeading } from "@/components/common/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import type { Review } from "@/lib/types";

export function Testimonials({ reviews }: { reviews: Review[] }) {
  if (!reviews.length) return null;
  return (
    <section className="bg-clay/50 py-20">
      <div className="container-page">
        <SectionHeading eyebrow="From our buyers" title="Real reviews from real orders" text="Written by buyers after their orders arrived." />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {reviews.slice(0, 6).map((review, index) => (
            <Reveal key={review._id} delay={index * 0.05}>
              <ReviewCard review={review} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
