import type { ReactNode } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { ProjectImage } from "@/components/ProjectImage";
import { CtaSection } from "@/components/CtaSection";
import {
  getProject,
  projects,
  type CaseSection,
  type Project,
  type ProjectLink,
  type Shot,
} from "@/lib/projects";
import { SITE_URL, pageHead } from "@/lib/site";

export const Route = createFileRoute("/projects/$slug")({
  loader: ({ params }) => {
    const project = getProject(params.slug);
    if (!project) throw notFound();
    return { slug: project.slug };
  },
  head: ({ loaderData }) => {
    const project = loaderData && getProject(loaderData.slug);
    if (!project) return {};
    return pageHead({
      title: `${project.name} — ${project.subtitle} | Automa8`,
      description: `${project.name} case study: ${project.summary}`,
      path: `/projects/${project.slug}`,
      image: `${SITE_URL}${project.cover.base}-1440.jpg`,
      imageAlt: project.cover.alt,
    });
  },
  component: CaseStudyPage,
});

const LINK_COPY: Record<
  ProjectLink["kind"],
  { fact: string; title: string; button: string; text: (name: string, label: string) => string }
> = {
  website: {
    fact: "Live website",
    title: "See it live",
    button: "Visit the website",
    text: (name, label) => `${name} is live. Explore the real site at ${label}.`,
  },
  "google-play": {
    fact: "Get the app",
    title: "Get the app",
    button: "Get it on Google Play",
    text: (name) => `The ${name} is live on Google Play for Android phones.`,
  },
};

function CaseStudyPage() {
  const { slug } = Route.useLoaderData();
  const project = getProject(slug)!;
  const cs = project.caseStudy;
  const index = projects.findIndex((p) => p.slug === slug);
  const next = projects[(index + 1) % projects.length]!;
  const [leadShot, ...desktopShots] = cs.gallery.filter((s) => s.kind === "desktop");
  const appShots = cs.gallery.filter((s) => s.kind === "app");
  const mobileShots = cs.gallery.filter((s) => s.kind === "mobile");

  return (
    <SiteLayout>
      <article>
        <header className="container-page pb-10 pt-6 md:pb-14 md:pt-10">
          <Link
            to="/projects"
            className="type-small inline-flex min-h-11 items-center gap-2 text-muted-foreground transition-colors duration-200 hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden /> All projects
          </Link>
          <div className="mt-6 grid gap-x-16 gap-y-5 md:mt-10 lg:grid-cols-[1.6fr_1fr] lg:items-end">
            <h1 className="type-display animate-rise">{project.name}</h1>
            <p
              className="type-lead animate-rise text-muted-foreground lg:pb-2"
              style={{ animationDelay: "90ms" }}
            >
              {project.subtitle}
            </p>
          </div>
        </header>

        <div className="container-page">
          <ProjectImage
            shot={project.cover}
            priority
            morph={`project-${project.slug}`}
            sizes="(min-width: 1360px) 1250px, 94vw"
          />
        </div>

        <div className="container-page">
          {/* Overview, with the facts beside it */}
          <section
            aria-labelledby="overview"
            className="grid gap-x-16 gap-y-12 pb-20 pt-14 md:pb-28 md:pt-20 lg:grid-cols-[1.6fr_1fr]"
          >
            <div>
              <h2 id="overview" className="sr-only">
                Overview
              </h2>
              <Paragraphs section={cs.overview} lead />
            </div>
            <dl className="type-small grid content-start gap-6 sm:grid-cols-3 lg:grid-cols-1 lg:pt-1.5">
              <Fact label="Type">{project.category}</Fact>
              {project.location && <Fact label="Location">{project.location}</Fact>}
              {project.link ? (
                <Fact label={LINK_COPY[project.link.kind].fact}>
                  <a
                    href={project.link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-inline"
                  >
                    {project.link.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </Fact>
              ) : (
                <Fact label="Availability">Internal use, no public link</Fact>
              )}
            </dl>
          </section>

          <div className="grid gap-x-16 gap-y-14 border-t border-border pb-20 pt-14 md:grid-cols-2 md:pb-28 md:pt-20">
            <TextBlock id="challenge" title="The challenge" section={cs.challenge} />
            <TextBlock id="approach" title="The approach" section={cs.approach} />
          </div>

          {leadShot && <Captioned shot={leadShot} sizes="(min-width: 1360px) 1250px, 94vw" />}

          {appShots.length > 0 && (
            // On a phone the screens sit in a row to swipe through, like the store listing.
            <ul
              aria-label="App screens"
              tabIndex={0}
              className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto rounded-md px-5 pb-4 sm:mx-0 sm:grid sm:grid-cols-4 sm:gap-x-6 sm:gap-y-10 sm:overflow-visible sm:px-0 sm:pb-0"
            >
              {appShots.map((shot) => (
                <li key={shot.base} className="w-[62vw] shrink-0 snap-start sm:w-auto">
                  <Captioned
                    shot={shot}
                    sizes="(min-width: 1360px) 290px, (min-width: 640px) 22vw, 62vw"
                  />
                </li>
              ))}
            </ul>
          )}

          <section
            aria-labelledby="design"
            className={`grid gap-x-16 gap-y-10 py-20 md:py-28 ${
              mobileShots.length > 0 ? "lg:grid-cols-2 lg:items-center" : "lg:grid-cols-[1fr_1.6fr]"
            }`}
          >
            <div className={mobileShots.length > 0 ? "" : "lg:contents"}>
              <h2 id="design" className="type-heading">
                Design
              </h2>
              <Paragraphs
                section={cs.design}
                className={mobileShots.length > 0 ? "mt-6" : "mt-6 lg:mt-0"}
              />
            </div>
            {mobileShots.length > 0 && (
              <div className="grid max-w-lg grid-cols-2 items-start gap-5 sm:gap-8 lg:justify-self-end">
                {mobileShots.map((shot, i) => (
                  <ProjectImage
                    key={shot.base}
                    shot={shot}
                    sizes="(min-width: 640px) 240px, 44vw"
                    className={i % 2 === 1 ? "mt-12 sm:mt-20" : ""}
                  />
                ))}
              </div>
            )}
          </section>

          {desktopShots.length > 0 && (
            <div className="grid gap-x-10 gap-y-12 pb-20 md:grid-cols-2 md:pb-28">
              {desktopShots.map((shot, i) => {
                const wide = desktopShots.length % 2 === 1 && i === desktopShots.length - 1;
                return (
                  <Captioned
                    key={shot.base}
                    shot={shot}
                    className={wide ? "md:col-span-2" : ""}
                    sizes={
                      wide ? "(min-width: 1360px) 1250px, 94vw" : "(min-width: 768px) 46vw, 94vw"
                    }
                  />
                );
              })}
            </div>
          )}

          <section
            aria-labelledby="features"
            className="grid gap-x-16 gap-y-12 border-t border-border py-14 md:py-20 lg:grid-cols-[1fr_1.6fr]"
          >
            <h2 id="features" className="type-heading">
              What it does
            </h2>
            <ul className="grid gap-x-12 gap-y-9 sm:grid-cols-2">
              {cs.features.map((f) => (
                <li key={f.title}>
                  <h3 className="type-subheading">{f.title}</h3>
                  <p className="type-small mt-1.5 text-muted-foreground">{f.description}</p>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="development"
            className="grid gap-x-16 gap-y-8 border-t border-border py-14 md:py-20 lg:grid-cols-[1fr_1.6fr]"
          >
            <h2 id="development" className="type-heading">
              How it was built
            </h2>
            <div className="max-w-2xl">
              <Paragraphs section={cs.development} />
              <h3 className="type-small mt-10 font-medium">Technology</h3>
              <ul className="type-small mt-2 flex flex-wrap gap-x-6 gap-y-1 text-muted-foreground">
                {cs.technology.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </section>

          <section
            aria-labelledby="see-it"
            className="grid gap-x-16 gap-y-8 border-t border-border py-14 md:py-20 lg:grid-cols-[1fr_1.6fr]"
          >
            <h2 id="see-it" className="type-heading">
              {project.link ? LINK_COPY[project.link.kind].title : "Current status"}
            </h2>
            <div className="max-w-2xl">
              <p className="text-muted-foreground">
                {project.link
                  ? LINK_COPY[project.link.kind].text(project.name, project.link.label)
                  : project.availability}
              </p>
              {project.link && (
                <a
                  href={project.link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary mt-8"
                >
                  {LINK_COPY[project.link.kind].button}
                  <span className="sr-only">(opens {project.link.label} in a new tab)</span>
                </a>
              )}
            </div>
          </section>
        </div>
      </article>

      {next.slug !== project.slug && <NextProject project={next} />}
      <CtaSection />
    </SiteLayout>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="mt-0.5">{children}</dd>
    </div>
  );
}

function TextBlock({ id, title, section }: { id: string; title: string; section: CaseSection }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="type-heading">
        {title}
      </h2>
      <Paragraphs section={section} className="mt-6" />
    </section>
  );
}

function Captioned({
  shot,
  sizes,
  className = "",
}: {
  shot: Shot;
  sizes: string;
  className?: string;
}) {
  return (
    <figure className={className}>
      <ProjectImage shot={shot} sizes={sizes} />
      <figcaption className="mt-3 text-sm leading-snug text-muted-foreground">
        {shot.caption}
      </figcaption>
    </figure>
  );
}

function Paragraphs({
  section,
  lead,
  className = "",
}: {
  section: CaseSection;
  lead?: boolean;
  className?: string;
}) {
  return (
    <div className={`max-w-2xl space-y-5 ${className}`}>
      {section.paragraphs.map((p, i) => (
        <p key={i} className={lead && i === 0 ? "type-heading" : "text-muted-foreground"}>
          {p}
        </p>
      ))}
    </div>
  );
}

function NextProject({ project }: { project: Project }) {
  return (
    <section aria-label="Next project" className="border-t border-border">
      <Link
        to="/projects/$slug"
        params={{ slug: project.slug }}
        className="group container-page grid items-center gap-x-16 gap-y-8 py-16 md:grid-cols-[1fr_1.4fr] md:py-24"
      >
        <div>
          <p className="text-muted-foreground">Next project</p>
          <p className="type-title mt-3">
            <span className="link-line">{project.name}</span>
          </p>
        </div>
        <ProjectImage
          shot={project.cover}
          morph={`project-${project.slug}`}
          sizes="(min-width: 768px) 55vw, 94vw"
        />
      </Link>
    </section>
  );
}
