import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { SiteLayout } from "../components/SiteLayout";
import { contact } from "../lib/site";
import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <SiteLayout>
      <div className="container-page section-y">
        <h1 className="type-display max-w-[12ch]">This page doesn&apos;t exist.</h1>
        <p className="type-lead mt-7 max-w-md text-muted-foreground">
          The address may have changed, or the link may be wrong.
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
          <Link to="/" className="btn btn-primary">
            Go to the homepage
          </Link>
          <Link to="/projects" className="link-inline">
            See our projects
          </Link>
        </div>
      </div>
    </SiteLayout>
  );
}

// The router types `error` as unknown; it is only ever handed to the reporter, which takes unknown.
function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);
  return (
    <main className="container-page flex min-h-screen flex-col justify-center py-16">
      {/* Kept free of shared components: one of them may be what failed. */}
      <img
        src="/logo/automa8-wordmark-light.svg"
        alt="Automa8"
        width={150}
        height={29}
        className="h-[29px] w-auto self-start"
      />
      <h1 className="type-title mt-12 max-w-[16ch]">This page didn&apos;t load.</h1>
      <p className="type-lead mt-6 max-w-md text-muted-foreground">
        Check your connection, then try again. If it keeps happening, write to{" "}
        <a href={`mailto:${contact.email}`} className="link-inline">
          {contact.email}
        </a>
        .
      </p>
      <button
        type="button"
        onClick={() => {
          router.invalidate();
          reset();
        }}
        className="btn btn-primary mt-10 self-start"
      >
        Try again
      </button>
    </main>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Automa8 | AI Systems, Websites & Business Automation" },
      {
        name: "description",
        content:
          "Automa8 builds AI systems, modern websites and business automation for real businesses.",
      },
      { name: "author", content: "Umair Ashraf" },
      { name: "theme-color", content: "#f6f8f9" },
      { property: "og:site_name", content: "Automa8" },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "en_US" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "apple-mobile-web-app-title", content: "Automa8" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/svg+xml", href: "/favicon/favicon.svg" },
      { rel: "icon", type: "image/png", href: "/favicon/favicon-32.png", sizes: "32x32" },
      { rel: "icon", type: "image/png", href: "/favicon/favicon-96.png", sizes: "96x96" },
      { rel: "shortcut icon", href: "/favicon.ico" },
      { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
      { rel: "manifest", href: "/site.webmanifest" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <RouteProgress />
      <Outlet />
    </QueryClientProvider>
  );
}

/** A thin line along the top while the next page is loading. */
function RouteProgress() {
  const pending = useRouterState({ select: (s) => s.status === "pending" });
  return pending ? <div className="route-progress print:hidden" aria-hidden /> : null;
}
