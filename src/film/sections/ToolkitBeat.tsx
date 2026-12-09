import { ArrowUpRight } from "lucide-react";
import { APPS, findApp } from "../../content/apps";
import { FEATURED_SLUGS } from "../../content/featured";
import { groupLabel, groupShortLabel } from "../../content/groups";
import { Constellation } from "../Constellation";
import { BeatPoster } from "../BeatPoster";
import { useShowPoster } from "../PosterContext";
import { BEATS } from "../beats";

export function ToolkitBeat() {
  const meta = BEATS[4]!;
  const featured = FEATURED_SLUGS.map((slug) => findApp(slug)).filter(
    (app): app is NonNullable<typeof app> => app !== undefined,
  );
  const showPoster = useShowPoster();

  return (
    <section id="beat-toolkit" className="beat" aria-labelledby="beat-toolkit-heading">
      {showPoster ? <BeatPoster id="ring" /> : null}
      <div className="beat-scrim" aria-hidden="true" />
      <div className="beat-inner">
        <header className="max-w-3xl">
          <div className="beat-meta">
            <p className="eyebrow">
              {meta.number} / {meta.eyebrow}
            </p>
          </div>
          <h2 id="beat-toolkit-heading" className="display-lg">
            {meta.headline}
          </h2>
          <p className="lead mt-5">{meta.body}</p>
          <p className="beat-caption">{meta.caption}</p>
        </header>

        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div className="order-2 space-y-4 lg:order-1">
            <Constellation />
            <div className="readout p-4">
              <p className="readout-label mb-3">Featured</p>
              <ul className="space-y-3">
                {featured.map((app) => (
                  <li key={app.slug} className="border-b border-line pb-3 last:border-0 last:pb-0">
                    <p className="font-mono text-[0.66rem] text-faint">{app.number}</p>
                    <h3 className="text-sm font-semibold text-fg">{app.name}</h3>
                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                      <a href={`#/apps/${app.slug}`} className="text-signal">
                        Details
                      </a>
                      <a
                        href={app.demoUrl}
                        className="inline-flex items-center gap-1 text-signal"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Open demo <ArrowUpRight size={12} aria-hidden="true" />
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <p className="readout-label mb-3">All {APPS.length} tools · 01—21</p>
            <ol className="tool-list">
              {APPS.map((app) => (
                <li key={app.slug}>
                  <a className="tool-row" href={`#/apps/${app.slug}`}>
                    <span className="tool-number">{app.number}</span>
                    <span className="tool-name">{app.name}</span>
                    <span className="tool-group" aria-hidden="true" title={groupLabel(app.group)}>
                      {groupShortLabel(app.group)}
                    </span>
                    <span className="sr-only">, {groupLabel(app.group)}</span>
                  </a>
                </li>
              ))}
            </ol>
            <a className="btn mt-5" href="#/toolkit">
              Search and filter the toolkit
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
