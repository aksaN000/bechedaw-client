export function PageHeader({ eyebrow, title, text, children }: { eyebrow?: string; title: string; text?: string; children?: React.ReactNode }) {
  return (
    <section className="border-b bg-clay/60">
      <div className="container-page py-10 md:py-14">
        {eyebrow && <p className="mb-2 text-xs font-semibold tracking-[0.18em] text-primary uppercase">{eyebrow}</p>}
        <h1 className="font-heading text-3xl font-semibold md:text-5xl">{title}</h1>
        {text && <p className="mt-3 max-w-2xl text-muted-foreground md:text-lg">{text}</p>}
        {children}
      </div>
    </section>
  );
}
