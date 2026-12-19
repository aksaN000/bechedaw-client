import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";

export const metadata: Metadata = { title: "Terms and safety" };

const SECTIONS = [
  { title: "Accounts", items: ["One account per person. Keep your password private.", "Buyer accounts work straight away. Seller accounts start selling after an admin approves the application.", "We may suspend or ban accounts that break these rules."] },
  { title: "Listings", items: ["List only things you own and can hand over. No counterfeit, stolen, dangerous or illegal items.", "Describe the condition honestly and use your own photos.", "Every new or changed listing is reviewed before it goes live."] },
  { title: "Payments and refunds", items: ["Pay only through Bechedaw checkout. Payments are verified on our server before an order is confirmed.", "An item is held for 30 minutes while you pay. If the payment does not finish, it becomes available again.", "If a seller cancels a paid order or an admin approves a refund, the money goes back to your card. Banks usually take 5 to 10 working days."] },
  { title: "Reviews", items: ["Only the buyer of a delivered order can review it, once.", "Reviews must be honest and polite. Abusive or fake reviews are removed."] },
  { title: "Staying safe", items: ["Never send money to a seller outside Bechedaw.", "Check the item when it arrives before you mark the order delivered.", "If something feels wrong, contact us with the order number."] },
];

export default function TermsPage() {
  return (
    <>
      <PageHeader eyebrow="Terms and safety" title="The short, plain rules" text="What we expect from buyers and sellers, and what you can expect from us." />
      <div className="container-page max-w-3xl space-y-10 py-12">
        {SECTIONS.map((section) => (
          <section key={section.title}>
            <h2 className="font-heading text-2xl font-semibold">{section.title}</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-muted-foreground marker:text-primary">
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
