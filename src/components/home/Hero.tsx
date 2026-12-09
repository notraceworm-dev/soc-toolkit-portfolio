import { ArrowRight, Code2, Mail, MapPin, BriefcaseBusiness, Sparkles } from "lucide-react";
import type { Profile } from "../../content/types";
import { CopyButton } from "../CopyButton";

const CONTACT_LINK =
  "inline-flex items-center gap-2 rounded-md px-1 py-0.5 text-muted no-underline transition-colors hover:text-fg focus-visible:text-fg";

export function Hero({ profile }: { profile: Profile }) {
  const { contacts } = profile;

  return (
    <section className="hero-glow relative -mx-6 -mt-10 overflow-hidden border-b border-line px-6 pb-12 pt-14">
      <div className="pointer-events-none absolute inset-0 grid-fade opacity-40" aria-hidden="true" />
      <div className="relative mx-auto max-w-[1400px]">
        {profile.isPlaceholder ? (
          <p className="no-print mb-8 inline-flex max-w-3xl items-start gap-2 rounded-lg border border-warn/40 bg-surface/80 px-3 py-2 text-xs text-muted">
            <Sparkles size={14} className="mt-0.5 shrink-0 text-warn" aria-hidden="true" />
            <span>
              <strong className="font-semibold text-fg">Demo content.</strong> Every personal
              detail is a marked placeholder. Replace{" "}
              <span className="font-mono text-fg">src/content/profile.ts</span>,{" "}
              <span className="font-mono text-fg">experience.ts</span> and{" "}
              <span className="font-mono text-fg">skills.ts</span> with your own.
            </span>
          </p>
        ) : null}

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start">
          <div>
            <p className="mb-4 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              <span className="inline-flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-ok" aria-hidden="true" />
                {profile.availability}
              </span>
            </p>
            <h1 className="text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">
              {profile.name}
            </h1>
            <p className="mt-3 text-lg text-muted">
              {profile.title}
              <span className="mx-2 text-faint" aria-hidden="true">
                ·
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={15} aria-hidden="true" /> {profile.location}
              </span>
            </p>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-fg/90">
              {profile.valueProposition}
            </p>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{profile.bio}</p>

            <div className="mt-8">
              <a className="btn btn-primary" href="#/toolkit">
                View the SOC Toolkit <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>

            <ul className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm" aria-label="Contact links">
              <li className="flex items-center gap-1">
                <a className={CONTACT_LINK} href={`mailto:${contacts.email}`}>
                  <Mail size={17} className="text-accent" aria-hidden="true" />
                  <span>{contacts.email}</span>
                </a>
                <CopyButton
                  value={contacts.email}
                  label="Copy email address"
                  buttonText="Copy"
                  className="btn btn-ghost !px-2 !py-1"
                />
              </li>
              <li>
                <a className={CONTACT_LINK} href={contacts.linkedin} target="_blank" rel="noopener noreferrer">
                  <BriefcaseBusiness size={17} className="text-accent" aria-hidden="true" />
                  <span>LinkedIn</span>
                </a>
              </li>
              {contacts.github ? (
                <li>
                  <a className={CONTACT_LINK} href={contacts.github} target="_blank" rel="noopener noreferrer">
                    <Code2 size={17} className="text-accent" aria-hidden="true" />
                    <span>GitHub</span>
                  </a>
                </li>
              ) : null}
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {profile.highlights.map((highlight) => (
              <div key={highlight.label} className="card !p-4">
                <p className="text-2xl font-semibold tracking-tight text-accent">{highlight.value}</p>
                <p className="mt-1 text-xs leading-snug text-muted">{highlight.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
