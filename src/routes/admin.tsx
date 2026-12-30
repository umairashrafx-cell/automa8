import { createFileRoute, Link, Outlet, useRouter, useRouterState } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { LogOut } from "lucide-react";
import { Wordmark } from "@/components/Wordmark";
import { signOut } from "@/lib/admin.functions";

/**
 * The admin area's shell. Everything under /admin is for one person and must never be indexed,
 * so the whole branch carries noindex and the pages themselves check the session.
 */
export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [{ title: "Admin | Automa8" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: AdminLayout,
});

const navLinks = [
  { to: "/admin", label: "Proposals" },
  { to: "/admin/rates", label: "Rates" },
] as const;

function AdminLayout() {
  const router = useRouter();
  const signOutFn = useServerFn(signOut);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const onLogin = pathname.startsWith("/admin/login");

  async function handleSignOut() {
    await signOutFn();
    await router.navigate({ to: "/admin/login" });
    await router.invalidate();
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background print:hidden">
        <div className="container-page flex h-16 items-center gap-4 md:h-20 md:gap-10">
          <Link to="/" aria-label="Back to the Automa8 website" className="shrink-0 rounded-md">
            <Wordmark height={24} />
          </Link>

          {!onLogin && (
            <>
              <nav aria-label="Admin" className="flex items-center gap-5 max-md:ml-auto md:gap-8">
                {navLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    activeOptions={{ exact: link.to === "/admin" }}
                    className="group type-small inline-flex h-11 items-center"
                  >
                    {({ isActive }) => (
                      <span
                        data-active={isActive}
                        className={`link-line ${isActive ? "text-foreground" : "text-muted-foreground"}`}
                      >
                        {link.label}
                      </span>
                    )}
                  </Link>
                ))}
              </nav>
              <button
                type="button"
                onClick={handleSignOut}
                // The label is hidden on narrow screens, so name the button for screen readers.
                aria-label="Sign out"
                className="type-small -mr-3 flex h-11 min-w-11 items-center justify-center gap-2 rounded-[10px] px-3 text-muted-foreground transition-colors hover:text-foreground md:ml-auto"
              >
                <LogOut className="size-4" aria-hidden="true" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </>
          )}
        </div>
      </header>

      <main className="container-page py-10 md:py-14 print:p-0">
        <Outlet />
      </main>
    </div>
  );
}
