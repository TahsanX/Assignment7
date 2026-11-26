export function PageHero({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <section className="border-b bg-muted/30">
      <div className="mx-auto max-w-4xl px-4 py-14 text-center sm:px-6">
        <p className="text-sm font-medium text-primary">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted-foreground text-pretty">{description}</p>
      </div>
    </section>
  );
}
