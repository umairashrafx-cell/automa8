import type { ReactNode } from "react";

/** The top of an inner page: the page's single H1 and a short lead set beside it. */
export function PageIntro({ title, lead }: { title: ReactNode; lead?: ReactNode }) {
  return (
    <header className="container-page grid gap-x-16 gap-y-7 pb-14 pt-14 md:pb-20 md:pt-24 lg:grid-cols-[1.6fr_1fr] lg:items-end">
      <h1 className="type-display animate-rise">{title}</h1>
      {lead && (
        <p
          className="type-lead animate-rise max-w-xl text-muted-foreground lg:pb-2"
          style={{ animationDelay: "90ms" }}
        >
          {lead}
        </p>
      )}
    </header>
  );
}
