import type { ReactNode } from "react";
import { SiteLayout } from "./SiteLayout";

export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <SiteLayout>
      <div className="container-page grid gap-x-16 gap-y-10 pb-24 pt-14 md:pb-36 md:pt-24 lg:grid-cols-[1fr_1.6fr]">
        <header className="lg:sticky lg:top-28 lg:self-start">
          <h1 className="type-title">{title}</h1>
          <p className="type-small mt-4 text-muted-foreground">Last updated {updated}</p>
        </header>
        <div className="legal max-w-[68ch] [&>h2:first-child]:mt-0">{children}</div>
      </div>
    </SiteLayout>
  );
}
