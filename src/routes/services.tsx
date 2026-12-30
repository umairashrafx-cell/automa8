import { useEffect, useState } from "react";
import { createFileRoute, Link, useLocation } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { PageIntro } from "@/components/PageIntro";
import { CtaSection } from "@/components/CtaSection";
import { services, type Service } from "@/lib/services";
import { getProject } from "@/lib/projects";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/services")({
  head: () =>
    pageHead({
      title: "Services | Automa8",
      description:
        "AI agents, business automation, websites & e-commerce, mobile apps and AI business systems — what each includes, who it’s for and how the work is done.",
      path: "/services",
    }),
  component: ServicesPage,
});

function ServicesPage() {
  const hash = useLocation({ select: (l) => l.hash });

  return (
    <SiteLayout>
      <PageIntro
        title="What we build"
        lead="Five ways we help businesses sell, operate and serve customers better, built around real workflows rather than tool lists."
      />
      <div className="container-page pb-24 lg:pb-36">
        {services.map((s, i) => (
          <ServiceRow key={s.slug} service={s} first={i === 0} target={hash === s.slug} />
        ))}
      </div>
      <CtaSection />
    </SiteLayout>
  );
}

/** One service. Closed, it is a name and a sentence; open, it is everything about it. */
function ServiceRow({
  service: s,
  first,
  target,
}: {
  service: Service;
  first: boolean;
  target: boolean;
}) {
  const [open, setOpen] = useState(first);
  const related = s.relatedProjects.map(getProject).filter((p) => p !== undefined);

  // A link to /services#mobile-apps arrives with that service already open.
  useEffect(() => {
    if (target) setOpen(true);
  }, [target]);

  return (
    <details
      id={s.slug}
      open={open}
      onToggle={(e) => setOpen(e.currentTarget.open)}
      className="disclosure group border-t border-border last:border-b"
    >
      <summary className="grid grid-cols-[1fr_auto] items-start gap-x-6 gap-y-3 rounded-md py-8 md:py-10 lg:grid-cols-[1fr_1.35fr_auto] lg:items-center lg:gap-x-16">
        <h2 className="type-title">{s.title}</h2>
        <p className="col-start-1 max-w-xl text-muted-foreground lg:col-start-2">{s.summary}</p>
        <span className="col-start-2 row-start-1 grid h-11 w-11 place-items-center lg:col-start-3">
          <Plus
            className="h-7 w-7 transition-transform duration-300 ease-flow group-open:rotate-45"
            strokeWidth={1.25}
            aria-hidden
          />
        </span>
      </summary>

      <div className="grid gap-x-16 gap-y-12 pb-16 pt-2 md:pb-24 lg:grid-cols-[1fr_1.35fr_2.75rem]">
        <div className="lg:col-start-1">
          <h3 className="type-subheading">How it usually goes</h3>
          <ol className="mt-5">
            {s.workflow.map((step, i) => (
              <li key={step} className="relative flex gap-4 pb-5 last:pb-0">
                {/* A real sequence, so it is numbered and joined up. */}
                {i < s.workflow.length - 1 && (
                  <span
                    className="absolute bottom-0 left-[13px] top-7 w-px bg-border-strong"
                    aria-hidden
                  />
                )}
                <span
                  className="grid h-[27px] w-[27px] shrink-0 place-items-center rounded-full border border-border-strong bg-card text-[13px] tabular-nums text-muted-foreground"
                  aria-hidden
                >
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <Link to="/contact" className="btn btn-secondary mt-10">
            Discuss {s.title.startsWith("AI") ? s.title : s.title.toLowerCase()}
          </Link>
        </div>

        <div className="order-first lg:order-none lg:col-start-2">
          <p className="type-lead">{s.what}</p>
          <p className="mt-5 text-muted-foreground">{s.whoFor}</p>
          <div className="mt-10 grid gap-10 sm:grid-cols-2">
            <List title="Problems it solves" items={s.problems} />
            <List title="What’s included" items={s.included} />
          </div>
          {related.length > 0 && (
            <div className="mt-10">
              <h3 className="type-subheading">See it in our work</h3>
              <ul className="mt-2 flex flex-wrap gap-x-8">
                {related.map((p) => (
                  <li key={p.slug}>
                    <Link
                      to="/projects/$slug"
                      params={{ slug: p.slug }}
                      className="link-inline inline-flex min-h-11 items-center"
                    >
                      {p.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </details>
  );
}

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="type-subheading">{title}</h3>
      <ul className="type-small mt-4 space-y-2.5 text-muted-foreground">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
