import type { ReactNode } from "react";
import { Code2, ShieldCheck } from "lucide-react";
import { isActiveNav, type Route } from "../lib/route";
import { profile } from "../content/profile";
import { JumpLink } from "./JumpLink";

const NAV = [
  { target: "home", label: "Home", href: "#/" },
  { target: "toolkit", label: "Toolkit", href: "#/toolkit" },
  { target: "experience", label: "Experience", href: "#/experience" },
  { target: "contact", label: "Contact", href: "#/contact" },
] as const;

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return `${parts[0]?.[0] ?? ""}${parts[parts.length - 1]?.[0] ?? ""}`.toUpperCase();
}

export function AppShell({ route, children }: { route: Route; children: ReactNode }) {
  const isHome = route.name === "home";

  return (
    <div className="flex min-h-screen flex-col">
      <JumpLink
        targetId="main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-surface-2 focus:px-3 focus:py-2 focus:text-sm"
      >
        Skip to content
      </JumpLink>

      <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-4 gap-y-2 px-6 py-3">
          <a href="#/" className="flex items-center gap-3 no-underline">
            <span className="hidden h-9 w-9 place-items-center rounded-md border border-line bg-surface font-mono text-xs font-semibold tracking-[0.08em] text-signal min-[400px]:grid">
              {initials(profile.name)}
            </span>
            <span>
              <span className="block font-display text-sm font-semibold leading-tight text-fg">
                {profile.name}
              </span>
              <span className="hidden font-mono text-[0.62rem] uppercase tracking-[0.14em] text-muted sm:block">
                {profile.title} · SOC Toolkit
              </span>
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
                      className={`inline-block whitespace-nowrap rounded-md px-2.5 py-2 font-mono text-[0.68rem] uppercase tracking-[0.1em] no-underline ${
                        active
                          ? "bg-surface-2 text-fg"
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

          <div className="ml-auto flex flex-wrap items-center gap-2">
            <span className="badge badge-ok hidden sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden="true" />
              Available immediately
            </span>
            <span className="badge badge-neutral">
              <ShieldCheck size={12} aria-hidden="true" /> Privacy: runs locally
            </span>
            <a
              href="https://github.com/notraceworm-dev/soc-toolkit-portfolio"
              className="btn btn-ghost"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Source code for this portfolio on GitHub"
            >
              <Code2 size={15} aria-hidden="true" /> <span className="hidden sm:inline">Source</span>
            </a>
          </div>
        </div>
      </header>

      <main
        id="main"
        tabIndex={isHome ? -1 : undefined}
        className={
          isHome
            ? "w-full flex-1 focus:outline-none"
            : "mx-auto w-full max-w-[1400px] flex-1 px-6 py-10"
        }
      >
        {isHome ? (
          <JumpLink
            targetId="beat-toolkit"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-24 focus:z-50 focus:rounded focus:bg-surface-2 focus:px-3 focus:py-2 focus:text-sm"
          >
            Skip the film, go to the toolkit
          </JumpLink>
        ) : null}
        {children}
      </main>

      <footer className="border-t border-line bg-bg px-6 py-5 text-center font-mono text-[0.68rem] uppercase tracking-[0.1em] text-muted">
        Part of the SOC Toolkit · All processing happens in your browser
      </footer>
    </div>
  );
}
