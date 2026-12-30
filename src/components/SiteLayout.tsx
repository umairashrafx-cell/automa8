import type { ReactNode } from "react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

/** Header, main landmark and footer shared by every page. */
export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-[10px] focus:bg-foreground focus:px-4 focus:py-2.5 focus:text-sm focus:text-background"
      >
        Skip to content
      </a>
      <Navbar />
      {/* data-page-body: made inert while the phone menu is open. */}
      <main id="main" data-page-body tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <Footer />
    </div>
  );
}
