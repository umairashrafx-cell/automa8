import { Link } from "@tanstack/react-router";

export function Hero() {
  return (
    <section className="container-page pb-14 pt-12 md:pb-20 md:pt-20 lg:pt-24">
      <h1 className="type-display animate-rise max-w-[27ch]">
        Websites, AI and automation for real businesses.
      </h1>

      <div
        className="animate-rise mt-9 grid gap-x-16 gap-y-8 md:mt-12 lg:grid-cols-[1fr_1.6fr] lg:items-center"
        style={{ animationDelay: "120ms" }}
      >
        <p className="type-lead max-w-md text-muted-foreground">
          We build digital systems that help businesses grow and operate better.
        </p>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <Link to="/contact" className="btn btn-primary">
            Start a project
          </Link>
          <Link to="/projects" className="link-inline inline-flex min-h-11 items-center">
            View projects
          </Link>
        </div>
      </div>
    </section>
  );
}
