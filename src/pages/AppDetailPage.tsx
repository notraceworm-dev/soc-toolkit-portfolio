import { ArrowLeft, ArrowRight, Code2, ExternalLink, ShieldCheck } from "lucide-react";
import type { AppEntry } from "../content/types";
import { appsByGroup } from "../content/apps";
import { groupLabel } from "../content/groups";
import { AppIcon } from "../components/icons";
import { AppCard } from "../components/AppCard";
import { ScreenshotFrame } from "../components/ScreenshotFrame";

export function AppDetailPage({ app }: { app: AppEntry }) {
  const related = appsByGroup(app.group).filter((entry) => entry.slug !== app.slug).slice(0, 3);

  return (
    <article>
      <a href="#/toolkit" className="inline-flex items-center gap-1 text-sm no-underline">
        <ArrowLeft size={15} aria-hidden="true" /> All apps
      </a>

      <header className="mt-5 flex flex-wrap items-start gap-5 border-b border-line pb-8">
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-xl border border-line bg-surface-2 text-accent">
          <AppIcon name={app.icon} size={32} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="badge badge-neutral">App {app.number}</span>
            <span className="badge badge-info">{groupLabel(app.group)}</span>
          </div>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">{app.name}</h1>
          <p className="mt-2 max-w-3xl text-base leading-relaxed text-muted">{app.problem}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <a
              className="btn btn-primary"
              href={app.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open demo <ExternalLink size={15} aria-hidden="true" />
            </a>
            <a
              href={app.sourceUrl}
              className="btn"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Source code for ${app.name} on GitHub`}
            >
              <Code2 size={15} aria-hidden="true" /> Source
            </a>
          </div>
        </div>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div className="space-y-8">
          <section aria-labelledby="problem-heading">
            <h2 id="problem-heading" className="text-lg font-semibold">
              The problem it solves
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{app.problem}</p>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              This is one of 21 small tools built around the same idea: keep the analyst in flow,
              do the repetitive parsing correctly, and produce an output that can go straight into
              a ticket.
            </p>
          </section>

          <section aria-labelledby="audience-heading">
            <h2 id="audience-heading" className="text-lg font-semibold">
              Who uses it, and when
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{app.audience}</p>
          </section>

          <section aria-labelledby="features-heading">
            <h2 id="features-heading" className="text-lg font-semibold">
              What it does
            </h2>
            <ul className="mt-3 space-y-2">
              {app.features.map((feature) => (
                <li key={feature} className="flex gap-2 text-sm text-muted">
                  <ArrowRight size={15} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="privacy-heading" className="card border-ok/40">
            <h2 id="privacy-heading" className="flex items-center gap-2 text-base font-semibold">
              <ShieldCheck size={18} className="text-ok" aria-hidden="true" />
              How it protects privacy
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{app.privacy}</p>
            <p className="mt-2 text-xs text-faint">
              No account, no analytics, no external API calls at runtime. Open the browser's
              network tab and check.
            </p>
          </section>

          <section aria-labelledby="stack-heading">
            <h2 id="stack-heading" className="text-lg font-semibold">
              Tech stack
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {app.stack.map((tag) => (
                <li key={tag} className="badge badge-neutral">
                  {tag}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <ScreenshotFrame slug={app.slug} name={app.name} icon={app.icon} />
          <div className="card">
            <h2 className="card-title">Try the demo</h2>
            <p className="text-sm text-muted">
              The demo is the real app, served from{" "}
              <span className="font-mono text-xs text-fg">apps/{app.slug}/</span> after{" "}
              <span className="font-mono text-xs text-fg">npm run assemble</span>. It opens in a
              new tab and loads no external resources.
            </p>
            <p className="mt-3 font-mono text-xs text-faint">#/apps/{app.slug}</p>
          </div>
        </aside>
      </div>

      {related.length > 0 ? (
        <section className="mt-14 border-t border-line pt-8" aria-labelledby="related-heading">
          <h2 id="related-heading" className="text-lg font-semibold">
            More in {groupLabel(app.group)}
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {related.map((entry) => (
              <AppCard key={entry.slug} app={entry} compact />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
