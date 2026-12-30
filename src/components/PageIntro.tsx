import type { ReactNode } from "react";

/** The top of an inner page: the page's single H1, with a short lead and an optional action beside it. */
export function PageIntro({
  title,
  lead,
  action,
}: {
  title: ReactNode;
  lead?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <header className="container-page grid gap-x-16 gap-y-7 pb-14 pt-14 md:pb-20 md:pt-24 lg:grid-cols-[1.6fr_1fr] lg:items-end">
      <h1 className="type-display animate-rise">{title}</h1>
      {lead && (
        <div className="animate-rise max-w-xl lg:pb-2" style={{ animationDelay: "90ms" }}>
          <p className="type-lead text-muted-foreground">{lead}</p>
          {action && <div className="mt-6">{action}</div>}
        </div>
      )}
    </header>
  );
}
