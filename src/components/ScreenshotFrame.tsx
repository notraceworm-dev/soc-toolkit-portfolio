import { useState } from "react";
import { AppIcon } from "./icons";

/**
 * Shows public/screenshots/<slug>.png when it exists; on a missing file it
 * falls back to a themed placeholder rather than a broken image icon.
 */
export function ScreenshotFrame({ slug, name, icon }: { slug: string; name: string; icon: string }) {
  const [failed, setFailed] = useState(false);
  const src = `${import.meta.env.BASE_URL}screenshots/${slug}.png`;

  return (
    <figure className="overflow-hidden rounded-xl border border-line bg-bg">
      <div className="flex items-center gap-2 border-b border-line bg-surface-2 px-3 py-2">
        <span className="h-2.5 w-2.5 rounded-full bg-sev-critical/70" aria-hidden="true" />
        <span className="h-2.5 w-2.5 rounded-full bg-sev-medium/70" aria-hidden="true" />
        <span className="h-2.5 w-2.5 rounded-full bg-sev-low/70" aria-hidden="true" />
        <span className="ml-2 truncate font-mono text-[0.7rem] text-faint">
          {slug} · runs locally
        </span>
      </div>
      {failed ? (
        <div className="grid-fade grid min-h-[16rem] place-items-center bg-surface px-6 py-12 text-center">
          <div>
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-xl border border-line bg-surface-2 text-accent">
              <AppIcon name={icon} size={26} />
            </span>
            <p className="mt-4 text-sm font-medium text-fg">{name}</p>
            <p className="mx-auto mt-1 max-w-sm text-xs text-muted">
              Screenshot coming when the app is published. The demo below is fully interactive.
            </p>
          </div>
        </div>
      ) : (
        <img
          src={src}
          alt={`Screenshot of the ${name}`}
          loading="lazy"
          decoding="async"
          className="block w-full bg-surface"
          onError={() => setFailed(true)}
        />
      )}
    </figure>
  );
}
