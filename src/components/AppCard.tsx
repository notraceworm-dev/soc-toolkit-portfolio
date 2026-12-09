import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import type { AppEntry } from "../content/types";
import { groupLabel } from "../content/groups";
import { AppIcon } from "./icons";

export function AppCard({
  app,
  compact = false,
  headingLevel = 3,
}: {
  app: AppEntry;
  compact?: boolean;
  headingLevel?: 3 | 4;
}) {
  const Heading = `h${headingLevel}` as "h3" | "h4";
  return (
    <a
      href={`#/apps/${app.slug}`}
      className="app-card card group flex h-full flex-col no-underline focus-visible:no-underline"
      aria-label={`${app.name}: ${app.problem}`}
    >
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-line bg-surface-2 text-accent">
          <AppIcon name={app.icon} size={20} />
        </span>
        <div className="min-w-0">
          <p className="font-mono text-xs text-faint">{app.number}</p>
          <Heading className="text-[0.95rem] font-semibold leading-snug text-fg group-hover:text-accent">
            {app.name}
          </Heading>
        </div>
      </div>

      <p className={`mt-3 text-sm text-muted ${compact ? "line-clamp-2" : "line-clamp-3"}`}>
        {app.problem}
      </p>

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
        <span className="badge badge-neutral">{groupLabel(app.group)}</span>
        <span className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-accent">
          View app <ArrowRight size={13} aria-hidden="true" />
        </span>
      </div>
    </a>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  children,
  id,
  action,
}: {
  eyebrow?: string;
  title: string;
  children?: ReactNode;
  id?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="max-w-2xl">
        {eyebrow ? (
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-accent">
            {eyebrow}
          </p>
        ) : null}
        <h2 id={id} className="text-xl font-semibold tracking-tight">
          {title}
        </h2>
        {children ? <p className="mt-2 text-sm text-muted">{children}</p> : null}
      </div>
      {action}
    </div>
  );
}
