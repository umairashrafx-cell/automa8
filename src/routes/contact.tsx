import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { ContactForm } from "@/components/ContactForm";
import { contact, pageHead, whatsappLink } from "@/lib/site";

export const Route = createFileRoute("/contact")({
  head: () =>
    pageHead({
      title: "Contact | Automa8",
      description:
        "Start a project with Automa8. Tell me what you’re trying to build, automate or improve.",
      path: "/contact",
    }),
  component: ContactPage,
});

const channels = [
  { label: "Email", value: contact.email, href: `mailto:${contact.email}`, external: false },
  {
    label: "WhatsApp",
    value: contact.whatsappDisplay,
    href: whatsappLink("Hi, I'd like to talk about a project."),
    external: true,
  },
  { label: "LinkedIn", value: "Umair Ashraf", href: contact.linkedin, external: true },
  ...(contact.calLink
    ? [
        {
          label: "Book a call",
          value: "30-minute intro call",
          href: `https://cal.com/${contact.calLink}`,
          external: true,
        },
      ]
    : []),
];

function ContactPage() {
  return (
    <SiteLayout>
      <div className="container-page grid gap-x-12 gap-y-14 pb-24 pt-14 md:pt-24 lg:grid-cols-[1fr_1.5fr] lg:pb-36 xl:grid-cols-[1fr_1.15fr] xl:gap-x-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h1 className="type-title animate-rise max-w-[12ch]">Let’s build something useful.</h1>
          <p
            className="type-lead animate-rise mt-6 max-w-md text-muted-foreground"
            style={{ animationDelay: "90ms" }}
          >
            Tell me what you’re trying to build, automate or improve.
          </p>

          <ul
            aria-label="Other ways to reach me"
            className="animate-rise mt-10 grid gap-y-1 lg:mt-14"
            style={{ animationDelay: "180ms" }}
          >
            {channels.map((c) => (
              <li key={c.label}>
                <a
                  href={c.href}
                  {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group grid min-h-11 grid-cols-[6.5rem_1fr] items-center"
                >
                  <span className="type-small text-muted-foreground">{c.label}</span>
                  <span className="justify-self-start">
                    <span className="link-inline">{c.value}</span>
                  </span>
                  {c.external && <span className="sr-only">(opens in a new tab)</span>}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <ContactForm />
      </div>
    </SiteLayout>
  );
}
