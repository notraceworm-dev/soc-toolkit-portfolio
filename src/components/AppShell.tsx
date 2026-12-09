import type { ReactNode } from "react";
import { Code2, ShieldCheck } from "lucide-react";
import { isActiveNav, type Route } from "../lib/route";
import { AppIcon } from "./icons";
import { profile } from "../content/profile";

const NAV = [
  { target: "home", label: "Home", href: "#/" },
  { target: "toolkit", label: "Toolkit", href: "#/toolkit" },
  { target: "experience", label: "Experience", href: "#/experience" },
  { target: "contact", label: "Contact", href: "#/contact" },
] as const;

export function AppShell({ route, children }: { route: Route; children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-surface-2 focus:px-3 focus:py-2 focus:text-sm"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-30 border-b border-line bg-bg/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-3 px-6 py-3">
          <a href="#/" className="flex items-center gap-3 no-underline">
            <span className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-surface-2 text-accent">
              <AppIcon name="UserRound" size={20} />
            </span>
            <span>
              <span className="block text-sm font-semibold leading-tight text-fg">
                {profile.name}
              </span>
              <span className="block text-xs text-muted">SOC Toolkit</span>
            </span>
          </a>

          <nav aria-label="Main" className="order-3 -mx-1 w-full overflow-x-auto md:order-none md:mx-0 md:ml-6 md:w-auto">
            <ul className="flex items-center gap-1">
              {NAV.map((item) => {
                const active = isActiveNav(route, item.target);
                return (
                  <li key={item.target}>
                    <a
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`inline-block whitespace-nowrap rounded-md px-3 py-2 text-sm no-underline ${
                        active
                          ? "bg-surface-2 font-semibold text-fg"
                          : "text-muted hover:bg-surface-2 hover:text-fg"
                      }`}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <span className="badge badge-ok">
              <ShieldCheck size={12} aria-hidden="true" /> Privacy: runs locally
            </span>
            <a
              href="https://github.com/notraceworm-dev/soc-toolkit-portfolio"
              className="btn btn-ghost"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Source code for this portfolio on GitHub"
            >
              <Code2 size={15} aria-hidden="true" /> Source
            </a>
          </div>
        </div>
      </header>

      <main id="main" className="mx-auto w-full max-w-[1400px] flex-1 px-6 py-10">
        {children}
      </main>

      <footer className="border-t border-line px-6 py-5 text-center text-xs text-muted">
        Part of the SOC Toolkit · All processing happens in your browser
      </footer>
    </div>
  );
}
