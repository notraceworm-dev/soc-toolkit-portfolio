import { ArrowRight } from "lucide-react";
import { GROUPS } from "../../content/groups";
import { appsByGroup } from "../../content/apps";
import { AppCard, SectionHeading } from "../AppCard";

export function ToolkitByGroup() {
  return (
    <section aria-labelledby="toolkit-heading">
      <SectionHeading
        id="toolkit-heading"
        eyebrow="The toolkit"
        title="21 local tools, one workflow"
        action={
          <a className="btn" href="#/toolkit">
            Browse and filter all apps <ArrowRight size={15} aria-hidden="true" />
          </a>
        }
      >
        Each app solves one specific problem in a SOC shift and runs entirely in the browser.
        Nothing is uploaded, nothing is tracked.
      </SectionHeading>

      <div className="space-y-10">
        {GROUPS.map((group) => {
          const apps = appsByGroup(group.key);
          return (
            <div key={group.key}>
              <div className="mb-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-fg">
                  {group.label}
                </h3>
                <span className="text-xs text-faint">
                  {apps.length} {apps.length === 1 ? "app" : "apps"}
                </span>
                <p className="w-full text-xs text-muted sm:w-auto">{group.description}</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {apps.map((app) => (
                  <AppCard key={app.slug} app={app} compact headingLevel={4} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
