import { Logo } from "@/components/layout/Logo";

const TAGS = [
  { item: "Rice cooker, 1.8 L", price: "৳1,800", place: "Mirpur", tilt: "-rotate-3" },
  { item: "Study table, teak", price: "৳4,500", place: "Agrabad", tilt: "rotate-2" },
  { item: "Kashmir willow bat", price: "৳1,200", place: "Zindabazar", tilt: "-rotate-1" },
];

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="container-page grid grid-cols-1 min-h-[calc(100vh-4rem)] items-stretch gap-10 py-10 lg:grid-cols-2">
      <section className="relative hidden overflow-hidden rounded-2xl bg-[#0e5a43] p-10 text-white lg:flex dark:bg-[#143a2e] lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-marigold/25 blur-3xl" />
        <Logo inverted className="text-white" />
        <div className="relative space-y-4">
          {TAGS.map((tag) => (
            <div key={tag.item} className={`tag-shape ml-6 flex w-fit items-center gap-4 bg-card py-3 pr-5 pl-8 text-card-foreground shadow-card ${tag.tilt}`}>
              <span className="size-2.5 rounded-full border-2 border-primary" />
              <span>
                <span className="block text-sm font-semibold">{tag.item}</span>
                <span className="block text-xs text-muted-foreground">{tag.place}</span>
              </span>
              <span className="ml-3 rounded-md bg-marigold px-2 py-1 text-sm font-bold text-marigold-foreground">{tag.price}</span>
            </div>
          ))}
        </div>
        <div className="relative">
          <p className="font-heading text-3xl leading-tight">Pre-owned, well loved, nearby.</p>
          <p className="mt-2 font-bangla text-lg text-white/80">পুরনো জিনিস, নতুন ঠিকানা।</p>
        </div>
      </section>
      <section className="mx-auto flex w-full max-w-md flex-col justify-center">
        <h1 className="font-heading text-3xl font-semibold">{title}</h1>
        <p className="mt-2 mb-8 text-muted-foreground">{subtitle}</p>
        {children}
      </section>
    </div>
  );
}
