import { Link } from "@tanstack/react-router";
import { contact } from "@/lib/site";

export function CtaSection({
  title = "Have something worth building?",
  text = "Tell us what you’re trying to build, automate or improve.",
}: {
  title?: string;
  text?: string;
}) {
  return (
    <section aria-labelledby="cta-title" className="section-y bg-card">
      <div className="container-page grid gap-x-16 gap-y-8 lg:grid-cols-[1.6fr_1fr] lg:items-end">
        <h2 id="cta-title" className="type-display max-w-[13ch]">
          {title}
        </h2>
        <div className="lg:pb-2">
          <p className="type-lead max-w-md text-muted-foreground">{text}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link to="/contact" className="btn btn-primary">
              Start a project
            </Link>
            <a href={`mailto:${contact.email}`} className="link-inline type-small">
              {contact.email}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
