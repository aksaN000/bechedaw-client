import { Clock, Mail, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";
import { ContactForm } from "@/components/contact/ContactForm";

export const metadata: Metadata = { title: "Contact", description: "Questions about an order, a refund or selling on Bechedaw? Get in touch." };

const WAYS = [
  { icon: Mail, title: "Email", text: "hello@bechedaw.com", href: "mailto:hello@bechedaw.com" },
  { icon: Phone, title: "Phone", text: "09600-000000", href: "tel:+8809600000000" },
  { icon: MapPin, title: "Office", text: "Road 27, Dhanmondi, Dhaka 1209" },
  { icon: Clock, title: "Hours", text: "Saturday to Thursday, 10 am to 7 pm" },
];

export default function ContactPage() {
  return (
    <>
      <PageHeader eyebrow="Contact" title="We are here to help" text="Questions about an order, a refund, or your seller application? Write to us and we usually reply within a working day." />
      <div className="container-page grid grid-cols-1 gap-10 py-12 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-4">
          {WAYS.map((way) => (
            <div key={way.title} className="flex gap-4 rounded-xl border bg-card p-5">
              <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground">
                <way.icon className="size-5" />
              </span>
              <div>
                <p className="font-semibold">{way.title}</p>
                {way.href ? (
                  <a href={way.href} className="text-muted-foreground hover:text-primary">
                    {way.text}
                  </a>
                ) : (
                  <p className="text-muted-foreground">{way.text}</p>
                )}
              </div>
            </div>
          ))}
          <p className="text-sm text-muted-foreground">For a problem with an order, open it from your dashboard first. The order number helps us find it quickly.</p>
        </div>
        <ContactForm />
      </div>
    </>
  );
}
