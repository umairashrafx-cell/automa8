import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { contact, navLinks, whatsappLink } from "@/lib/site";
import { Wordmark } from "./Wordmark";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // While the menu covers the page, the page behind it can't be scrolled, tabbed to or read out.
  useEffect(() => {
    if (!open) return;
    const behind = document.querySelectorAll<HTMLElement>("[data-page-body]");
    const { overflow } = document.body.style;
    behind.forEach((el) => (el.inert = true));
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    const wide = window.matchMedia("(min-width: 768px)");
    const onWide = () => wide.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      behind.forEach((el) => (el.inert = false));
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  return (
    <header
      style={{ viewTransitionName: "site-header" }}
      className={`sticky top-0 z-50 border-b transition-[background-color,border-color] duration-300 ${
        scrolled && !open
          ? "border-border bg-background/85 backdrop-blur-xl"
          : "border-transparent bg-background"
      }`}
    >
      <nav
        aria-label="Main"
        className="container-page flex h-[72px] items-center justify-between md:h-20"
      >
        <Link to="/" aria-label="Automa8 home" className="-m-2 rounded-md p-2" onClick={close}>
          <Wordmark />
        </Link>

        <ul className="hidden items-center gap-5 md:flex lg:gap-9">
          {navLinks.map((l) => (
            <li key={l.to}>
              <Link to={l.to} className="group inline-flex h-11 items-center text-[15px]">
                {({ isActive }) => (
                  <span
                    data-active={isActive}
                    className={`link-line transition-colors duration-200 ${
                      isActive
                        ? "text-foreground"
                        : "text-muted-foreground group-hover:text-foreground"
                    }`}
                  >
                    {l.label}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-4 md:flex lg:gap-6">
          <Link
            to="/admin"
            className="inline-flex h-11 items-center text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground"
          >
            <span className="link-line">Admin</span>
          </Link>
          <Link to="/contact" className="btn btn-secondary h-11! px-5! text-sm!">
            Start a project
          </Link>
        </div>

        <button
          ref={toggle}
          type="button"
          className="relative -mr-2.5 grid h-11 w-11 place-items-center rounded-full md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {/* Two lines that become a cross */}
          <span aria-hidden className="relative block h-3 w-6">
            <span
              className={`absolute inset-x-0 top-0 h-[1.5px] bg-foreground transition-transform duration-300 ease-flow ${
                open ? "translate-y-[5px] rotate-45" : ""
              }`}
            />
            <span
              className={`absolute inset-x-0 bottom-0 h-[1.5px] bg-foreground transition-transform duration-300 ease-flow ${
                open ? "-translate-y-[5.5px] -rotate-45" : ""
              }`}
            />
          </span>
        </button>
      </nav>

      <div
        id="mobile-menu"
        className={`absolute inset-x-0 top-full h-[calc(100dvh-72px)] overflow-y-auto bg-background transition-[opacity,visibility] duration-300 ease-flow md:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <div className="container-page flex min-h-full flex-col justify-between gap-12 pb-10 pt-6">
          <ul>
            {navLinks.map((l) => (
              <li key={l.to} className="border-b border-border">
                <Link
                  to={l.to}
                  onClick={close}
                  className="type-title block py-5 text-foreground"
                  activeProps={{ className: "text-brand!" }}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div>
            <Link to="/contact" onClick={close} className="btn btn-primary w-full">
              Start a project
            </Link>
            <ul className="type-small mt-6 text-muted-foreground">
              <li>
                <a href={`mailto:${contact.email}`} className="inline-flex min-h-11 items-center">
                  {contact.email}
                </a>
              </li>
              <li>
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center"
                >
                  WhatsApp {contact.whatsappDisplay}
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
              <li>
                <Link to="/admin" onClick={close} className="inline-flex min-h-11 items-center">
                  Admin
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </header>
  );
}
