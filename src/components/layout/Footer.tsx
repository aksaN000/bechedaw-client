import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { Logo } from "./Logo";
import { NewsletterForm } from "./NewsletterForm";

const COLUMNS = [
  {
    title: "Marketplace",
    links: [
      { href: "/listings", label: "Browse listings" },
      { href: "/categories", label: "Categories" },
      { href: "/listings?featured=true", label: "Featured" },
      { href: "/assistant", label: "Shopping assistant" },
    ],
  },
  {
    title: "Sell",
    links: [
      { href: "/register?as=sell", label: "Start selling" },
      { href: "/dashboard/user/become-seller", label: "Become a seller" },
      { href: "/about#how-it-works", label: "How it works" },
    ],
  },
  {
    title: "Bechedaw",
    links: [
      { href: "/about", label: "About us" },
      { href: "/contact", label: "Contact" },
      { href: "/terms", label: "Terms and safety" },
      { href: "/credits", label: "Photo credits" },
    ],
  },
];

const SOCIAL = [
  { label: "Facebook", href: "https://facebook.com", path: "M14 8.5V6.6c0-.9.6-1.1 1-1.1h2.6V1.6L14 1.5c-4 0-4.9 3-4.9 4.9v2.1H6.7v4h2.4v10h4.9v-10h3.3l.4-4Z" },
  { label: "Instagram", href: "https://instagram.com", path: "M12 7.2a4.8 4.8 0 1 0 0 9.6 4.8 4.8 0 0 0 0-9.6Zm0 7.9a3.1 3.1 0 1 1 0-6.2 3.1 3.1 0 0 1 0 6.2ZM17 5.9a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2ZM16.6 2H7.4A5.4 5.4 0 0 0 2 7.4v9.2A5.4 5.4 0 0 0 7.4 22h9.2a5.4 5.4 0 0 0 5.4-5.4V7.4A5.4 5.4 0 0 0 16.6 2Zm3.6 14.6a3.6 3.6 0 0 1-3.6 3.6H7.4a3.6 3.6 0 0 1-3.6-3.6V7.4a3.6 3.6 0 0 1 3.6-3.6h9.2a3.6 3.6 0 0 1 3.6 3.6Z" },
  { label: "X", href: "https://x.com", path: "M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77Zm-1.08 16.18h1.7L7.4 4.73H5.58Z" },
  { label: "YouTube", href: "https://youtube.com", path: "M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8ZM9.7 15V9l5.8 3Z" },
];

export function Footer() {
  return (
    <footer className="mt-20 border-t bg-card">
      <div className="container-page pt-12">
        <div className="relative flex flex-col gap-5 rounded-[1.75rem] border bg-accent px-6 py-7 pl-12 md:flex-row md:items-center md:justify-between md:px-10 md:pl-16">
          <span className="absolute top-1/2 left-5 size-3.5 -translate-y-1/2 rounded-full bg-card ring-4 ring-sand/60 md:left-7" aria-hidden />
          <div>
            <h2 className="font-heading text-2xl font-semibold text-accent-foreground">Good finds, once a week</h2>
            <p className="mt-1 text-sm text-muted-foreground">The best new listings near you and tips for selling faster. No spam.</p>
          </div>
          <NewsletterForm />
        </div>
      </div>
      <div className="container-page grid grid-cols-1 gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-sm text-sm text-muted-foreground">
            Pre-owned, well loved, nearby. A trusted place in Bangladesh to buy and sell used things from verified sellers.
          </p>
          <p className="font-bangla text-sm text-muted-foreground">পুরনো জিনিস, নতুন ঠিকানা।</p>
          <div className="flex gap-2">
            {SOCIAL.map((item) => (
              <a key={item.label} href={item.href} target="_blank" rel="noreferrer" aria-label={item.label} className="grid size-9 place-items-center rounded-full border text-muted-foreground transition-colors hover:border-primary hover:text-primary">
                <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden>
                  <path d={item.path} />
                </svg>
              </a>
            ))}
          </div>
        </div>
        {COLUMNS.map((column) => (
          <div key={column.title}>
            <h2 className="mb-3 text-sm font-semibold">{column.title}</h2>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-primary">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t">
        <div className="container-page flex flex-col gap-3 py-5 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <span className="flex items-center gap-1.5">
              <MapPin className="size-4" /> Road 27, Dhanmondi, Dhaka 1209
            </span>
            <a href="mailto:hello@bechedaw.com" className="flex items-center gap-1.5 hover:text-primary">
              <Mail className="size-4" /> hello@bechedaw.com
            </a>
            <a href="tel:+8809600000000" className="flex items-center gap-1.5 hover:text-primary">
              <Phone className="size-4" /> 09600-000000
            </a>
          </div>
          <p>© {new Date().getFullYear()} Bechedaw.com. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
