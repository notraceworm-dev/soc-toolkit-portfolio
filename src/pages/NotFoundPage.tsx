import { SearchX } from "lucide-react";

export function NotFoundPage({ path }: { path: string }) {
  return (
    <div className="mx-auto max-w-2xl py-16 text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-xl border border-line bg-surface-2 text-accent">
        <SearchX size={26} aria-hidden="true" />
      </span>
      <h1 className="mt-5 text-2xl font-semibold">That page is not here</h1>
      <p className="mt-2 text-sm text-muted">
        No page matches <span className="font-mono text-fg">{path || "#/"}</span>. The link may be
        old, or the app slug may be misspelled.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <a className="btn btn-primary" href="#/">
          Back to home
        </a>
        <a className="btn" href="#/toolkit">
          Browse the toolkit
        </a>
      </div>
    </div>
  );
}
