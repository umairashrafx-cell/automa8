import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { PageIntro } from "@/components/PageIntro";
import { ProjectImage } from "@/components/ProjectImage";
import { CtaSection } from "@/components/CtaSection";
import { projects, type Project } from "@/lib/projects";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/projects/")({
  head: () =>
    pageHead({
      title: "Projects | Automa8",
      description:
        "Selected projects by Automa8: the Al-Madina Jewellers website and Android app, the Khawaja Collection store and our own trading research system.",
      path: "/projects",
    }),
  component: ProjectsPage,
});

function ProjectsPage() {
  const [first, ...rest] = projects;

  return (
    <SiteLayout>
      <PageIntro
        title="Selected projects"
        lead="Websites, apps and systems built for real businesses, and for our own use."
      />

      <section
        aria-label="All projects"
        className="container-page grid gap-x-10 gap-y-16 pb-24 md:grid-cols-2 md:gap-y-24 lg:gap-x-14 lg:pb-36"
      >
        {first && <ProjectItem project={first} lead />}
        {rest.map((p, i) => (
          // An odd one out at the end gets the full width rather than half a row.
          <ProjectItem
            key={p.slug}
            project={p}
            lead={rest.length % 2 === 1 && i === rest.length - 1}
          />
        ))}
      </section>

      <CtaSection />
    </SiteLayout>
  );
}

function ProjectItem({ project: p, lead }: { project: Project; lead?: boolean }) {
  return (
    <article aria-labelledby={`project-${p.slug}`} className={lead ? "md:col-span-2" : ""}>
      <Link
        to="/projects/$slug"
        params={{ slug: p.slug }}
        className="group block rounded-[18px] focus-visible:outline-offset-8"
      >
        <ProjectImage
          shot={p.cover}
          priority={Boolean(lead) && p === projects[0]}
          morph={`project-${p.slug}`}
          ratio={lead ? undefined : "5 / 3"}
          sizes={lead ? "(min-width: 1360px) 1250px, 94vw" : "(min-width: 768px) 46vw, 94vw"}
        />
        <div
          className={`mt-6 grid gap-x-16 gap-y-3 ${lead ? "lg:mt-8 lg:grid-cols-[1fr_1.2fr]" : ""}`}
        >
          <div>
            <h2 id={`project-${p.slug}`} className="type-heading">
              <span className="link-line">{p.name}</span>
            </h2>
            <p className="type-small mt-1.5 text-muted-foreground">{p.shortCategory}</p>
          </div>
          <p className="max-w-xl text-muted-foreground">{p.summary}</p>
        </div>
      </Link>
    </article>
  );
}
