import { ArrowRight } from "lucide-react";
import { APPS, findApp } from "../../content/apps";
import { FEATURED_SLUGS, TOOLKIT_STATEMENT } from "../../content/featured";
import type { AppEntry } from "../../content/types";
import { AppCard, SectionHeading } from "../AppCard";

/** A short teaser on the home page; the full catalogue lives on the Toolkit page. */
export function FeaturedToolkit() {
  const featured = FEATURED_SLUGS.map((slug) => findApp(slug)).filter(
    (app): app is AppEntry => app !== undefined,
  );

  return (
    <section aria-labelledby="featured-heading">
      <SectionHeading
        id="featured-heading"
        eyebrow="The SOC Toolkit"
        title={TOOLKIT_STATEMENT.title}
        action={
          <a className="btn" href="#/toolkit">
            View all {APPS.length} tools <ArrowRight size={15} aria-hidden="true" />
          </a>
        }
      >
        {TOOLKIT_STATEMENT.body}
      </SectionHeading>
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.12em] text-fg">
        Featured tools
      </h3>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {featured.map((app) => (
          <AppCard key={app.slug} app={app} compact headingLevel={4} />
        ))}
      </div>
    </section>
  );
}
