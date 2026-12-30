import type { ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { FaLinkedinIn } from "react-icons/fa6";
import { SiteLayout } from "@/components/SiteLayout";
import { PageIntro } from "@/components/PageIntro";
import { CtaSection } from "@/components/CtaSection";
import { contact, pageHead } from "@/lib/site";

export const Route = createFileRoute("/about")({
  head: () =>
    pageHead({
      title: "About | Automa8",
      description:
        "Automa8 is an independent AI, web development and automation studio founded by Umair Ashraf, based in Pakistan and working globally.",
      path: "/about",
    }),
  component: AboutPage,
});

const steps = [
  { title: "Discover", desc: "Understand the business, its customers and the real problem." },
  { title: "Plan", desc: "Design the experience and the system behind it." },
  { title: "Build", desc: "Develop the website, AI features and integrations." },
  { title: "Automate", desc: "Connect workflows, APIs and day-to-day operations." },
  { title: "Launch", desc: "Deploy, test with real use and keep improving." },
];

const capabilities = [
  {
    title: "Web development",
    desc: "Modern websites, online stores and web applications that are fast, clear and built to be found.",
  },
  {
    title: "AI",
    desc: "Assistants and AI features that use a business’s own information, applied where they genuinely help.",
  },
  {
    title: "Automation",
    desc: "Workflows that connect forms, WhatsApp, email, CRMs and databases so routine work runs on its own.",
  },
  {
    title: "Business systems",
    desc: "Websites, data, AI and automation designed together around one way of working.",
  },
];

function AboutPage() {
  return (
    <SiteLayout>
      <PageIntro
        title="Useful technology, not unnecessary complexity."
        lead="Automa8 is an independent AI, web development and automation studio founded by Umair Ashraf."
        action={
          <a
            href={contact.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary"
          >
            <FaLinkedinIn className="h-4 w-4" aria-hidden />
            Umair Ashraf on LinkedIn
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        }
      />

      <div className="container-page pb-20 md:pb-28">
        <div className="grid gap-x-16 gap-y-8 border-t border-border pt-14 text-muted-foreground md:grid-cols-2 md:pt-20">
          <p className="type-lead text-foreground">
            Technology should make a business easier to run and easier to buy from. I start from how
            the business actually works, meaning its customers, its team and its daily routine, and
            build only what moves that forward.
          </p>
          <div className="space-y-5">
            <p>
              I work closely and directly with each client, from the first conversation to launch.
              Real projects come before tool lists: the right technology is whichever solves the
              problem cleanly and can be maintained afterwards.
            </p>
            <p>
              That means clear scopes, honest advice about what is worth building, and systems that
              are practical, scalable and designed around real workflows.
            </p>
          </div>
        </div>
      </div>

      <section aria-labelledby="process" className="section-y bg-card">
        <div className="container-page">
          <h2 id="process" className="type-title">
            How a project runs
          </h2>
          {/* Five steps in order: joined by a line, down the page on a phone and across it on a desk. */}
          <ol className="mt-12 grid lg:mt-16 lg:grid-cols-5">
            {steps.map((s, i) => (
              <li
                key={s.title}
                className="relative pb-10 pl-14 last:pb-0 lg:pb-0 lg:pl-0 lg:pr-8 lg:pt-14"
              >
                {i < steps.length - 1 && (
                  <span
                    className="absolute bottom-0 left-4 top-0 w-px bg-border-strong lg:bottom-auto lg:left-0 lg:right-0 lg:top-4 lg:h-px lg:w-auto"
                    aria-hidden
                  />
                )}
                <span
                  className="absolute left-0 top-0 grid h-8 w-8 place-items-center rounded-full border border-border-strong bg-card text-sm tabular-nums"
                  aria-hidden
                >
                  {i + 1}
                </span>
                <h3 className="type-subheading">{s.title}</h3>
                <p className="type-small mt-1.5 max-w-xs text-muted-foreground">{s.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <div className="container-page">
        <Row title="What I work on">
          <ul className="grid gap-x-12 gap-y-9 sm:grid-cols-2">
            {capabilities.map((c) => (
              <li key={c.title}>
                <h3 className="type-subheading">{c.title}</h3>
                <p className="type-small mt-1.5 text-muted-foreground">{c.desc}</p>
              </li>
            ))}
          </ul>
          <p className="mt-10">
            <Link to="/projects" className="link-inline">
              See the selected projects
            </Link>
          </p>
        </Row>

        <Row title="Based in Pakistan, working anywhere">
          <div className="max-w-2xl space-y-5 text-muted-foreground">
            <p>
              Projects run remotely over email, WhatsApp and video calls, with regular updates
              throughout.
            </p>
            <p>Built with OpenAI, Claude, n8n, Supabase, Next.js, React and APIs.</p>
          </div>
        </Row>
      </div>

      <CtaSection
        title="Have a problem worth solving?"
        text="Tell me what you’re trying to build, automate or improve."
      />
    </SiteLayout>
  );
}

function Row({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-x-16 gap-y-8 border-b border-border py-16 last:border-b-0 md:py-24 lg:grid-cols-[1fr_1.6fr]">
      <h2 className="type-heading max-w-[14ch]">{title}</h2>
      <div>{children}</div>
    </section>
  );
}
