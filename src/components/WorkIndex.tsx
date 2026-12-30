import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { projects } from "@/lib/projects";
import { ProjectImage } from "./ProjectImage";

/**
 * The homepage's centrepiece: every project by name, with one large screen beside them that
 * shows whichever name is pointed at or focused. Without a mouse, or on a narrow screen, each
 * project simply carries its own image. Same links and markup either way (see `stage:`).
 */
export function WorkIndex() {
  const [active, setActive] = useState(0);

  return (
    <section aria-labelledby="work-title" className="container-page pb-20 md:pb-28 lg:pb-36">
      <h2 id="work-title" className="sr-only">
        Selected projects
      </h2>

      <ul className="relative grid gap-14 md:gap-20 stage:block stage:min-h-[calc((min(100vw,1360px)-7rem)*0.6*0.6)]">
        {projects.map((p, i) => (
          <li key={p.slug}>
            <Link
              to="/projects/$slug"
              params={{ slug: p.slug }}
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              data-active={active === i}
              className="group block rounded-[12px] stage:w-[calc((100%-4rem)/2.6)] stage:rounded-md stage:py-5 stage:first:pt-0"
            >
              <ProjectImage
                shot={p.cover}
                ratio="5 / 3"
                priority={i === 0}
                morph={active === i ? `project-${p.slug}` : undefined}
                sizes="(min-width: 1360px) 750px, (min-width: 1024px) 58vw, 94vw"
                className="mb-6 stage:absolute! stage:right-0 stage:top-0 stage:mb-0 stage:w-[calc((100%-4rem)/2.6*1.6)] stage:opacity-0 stage:transition-opacity stage:duration-500 stage:ease-flow stage:group-data-[active=true]:opacity-100"
              />
              <h3 className="type-heading transition-colors duration-300 stage:text-muted-foreground stage:group-data-[active=true]:text-foreground">
                {p.name}
              </h3>
              <p className="type-small mt-2 max-w-md text-muted-foreground">{p.homeDescription}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
