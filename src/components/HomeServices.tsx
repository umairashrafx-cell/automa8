import { Link } from "@tanstack/react-router";
import { services } from "@/lib/services";

/** What we do, in one glance. Each line opens that service on the services page. */
export function HomeServices() {
  return (
    <section aria-labelledby="services-title" className="border-t border-border">
      <div className="container-page section-y grid gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.6fr]">
        <h2 id="services-title" className="type-title max-w-[10ch]">
          What we can build for you
        </h2>
        <ul className="grid gap-x-12 gap-y-10 sm:grid-cols-2">
          {services.map((s) => (
            <li key={s.slug}>
              <Link to="/services" hash={s.slug} className="group block rounded-md">
                <h3 className="type-subheading">
                  <span className="link-line">{s.title}</span>
                </h3>
                <p className="type-small mt-2 max-w-sm text-muted-foreground">{s.summary}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
