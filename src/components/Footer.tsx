import { Link } from "@tanstack/react-router";
import { FaDiscord, FaFacebookF, FaInstagram, FaLinkedinIn } from "react-icons/fa6";
import { contact, footerLinks, navLinks, whatsappLink } from "@/lib/site";
import { Wordmark } from "./Wordmark";

const socials = [
  { href: contact.linkedin, label: "LinkedIn", icon: FaLinkedinIn },
  { href: contact.instagram, label: "Instagram", icon: FaInstagram },
  { href: contact.facebook, label: "Facebook", icon: FaFacebookF },
  { href: contact.discord, label: "Discord", icon: FaDiscord },
];

const linkClass =
  "inline-flex min-h-11 items-center text-muted-foreground transition-colors duration-200 hover:text-foreground";

export function Footer() {
  return (
    <footer data-page-body className="border-t border-border">
      <div className="container-page grid gap-x-10 gap-y-12 pb-10 pt-16 sm:grid-cols-2 md:pt-20 lg:grid-cols-[2fr_1fr_1.2fr]">
        <div className="sm:col-span-2 lg:col-span-1">
          <Link to="/" aria-label="Automa8 home" className="inline-block rounded-md">
            <Wordmark height={30} />
          </Link>
          <p className="type-small mt-5 max-w-xs text-muted-foreground">
            Websites, AI and automation. Based in Pakistan, working with businesses anywhere.
          </p>
        </div>

        <nav aria-label="Footer">
          <ul className="type-small">
            {navLinks.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className={linkClass}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <ul className="type-small" aria-label="Contact">
            <li>
              <a href={`mailto:${contact.email}`} className={linkClass}>
                {contact.email}
              </a>
            </li>
            <li>
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                WhatsApp {contact.whatsappDisplay}
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          </ul>
          <ul className="-ml-3 mt-2 flex" aria-label="Automa8 on social media">
            {socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${s.label} (opens in a new tab)`}
                  title={s.label}
                  className="grid h-11 w-11 place-items-center text-muted-foreground transition-colors duration-200 hover:text-foreground"
                >
                  <s.icon className="h-[18px] w-[18px]" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="container-page flex flex-col-reverse gap-x-8 gap-y-2 pb-8 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
        <p>© 2026 Automa8</p>
        <ul className="flex flex-wrap gap-x-6">
          {footerLinks.map((l) => (
            <li key={l.to}>
              <Link to={l.to} className={linkClass}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
