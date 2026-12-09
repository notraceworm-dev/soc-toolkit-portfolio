import { ArrowDown, ArrowRight, BriefcaseBusiness, Code2, Mail, MapPin } from "lucide-react";
import { profile } from "../../content/profile";
import { HOME_READOUT } from "../../content/film";
import { BEATS } from "../beats";
import { BeatPoster } from "../BeatPoster";
import { useShowPoster } from "../PosterContext";
import { CopyButton } from "../../components/CopyButton";
import { JumpLink } from "../../components/JumpLink";

const CONTACT_LINK =
  "inline-flex items-center gap-2 rounded-md py-0.5 text-muted no-underline transition-colors hover:text-fg focus-visible:text-fg";

export function NoiseBeat() {
  const meta = BEATS[0]!;
  const availability = profile.availability.split(".")[0] ?? profile.availability;
  const showPoster = useShowPoster();

  return (
    <section id="beat-noise" className="beat" aria-labelledby="beat-noise-heading">
      {showPoster ? <BeatPoster id="noise" /> : null}
      <div className="beat-scrim" aria-hidden="true" />
      <div className="beat-inner">
        <div className="grid items-end gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)]">
          <div>
            <div className="beat-meta">
              <p className="eyebrow">
                {meta.number} / {meta.eyebrow}
              </p>
            </div>
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3 py-1 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-signal sm:hidden">
              <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden="true" />
              {availability}
            </p>
            <h1 id="beat-noise-heading" className="display-xl">
              {meta.headline}
            </h1>
            <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-base text-muted">
              <span className="text-fg">{profile.title}</span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={14} aria-hidden="true" />
                {profile.location}
              </span>
            </p>
            <p className="mt-6 max-w-2xl lead">{meta.body}</p>
            <p className="beat-caption">{meta.caption}</p>

            <div className="mt-8 flex flex-wrap gap-3">
              <JumpLink className="btn btn-primary" targetId="beat-toolkit">
                View the toolkit <ArrowRight size={15} aria-hidden="true" />
              </JumpLink>
              <a className="btn" href={`mailto:${profile.contacts.email}`}>
                <Mail size={15} aria-hidden="true" /> Email me
              </a>
            </div>

            <ul className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm" aria-label="Contact links">
              <li className="flex items-center gap-1">
                <a className={CONTACT_LINK} href={`mailto:${profile.contacts.email}`}>
                  <Mail size={16} className="text-signal" aria-hidden="true" />
                  <span>{profile.contacts.email}</span>
                </a>
                <CopyButton
                  value={profile.contacts.email}
                  label="Copy email address"
                  buttonText="Copy"
                  className="btn btn-ghost !px-2 !py-1 text-signal"
                />
              </li>
              <li>
                <a
                  className={CONTACT_LINK}
                  href={profile.contacts.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <BriefcaseBusiness size={16} className="text-signal" aria-hidden="true" />
                  <span>LinkedIn</span>
                </a>
              </li>
              {profile.contacts.github ? (
                <li>
                  <a
                    className={CONTACT_LINK}
                    href={profile.contacts.github}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Code2 size={16} className="text-signal" aria-hidden="true" />
                    <span>GitHub</span>
                  </a>
                </li>
              ) : null}
            </ul>
          </div>

          <aside className="readout" aria-label="Readout">
            <dl>
              {HOME_READOUT.map((row) => (
                <div className="readout-row" key={row.label}>
                  <dt className="readout-label">{row.label}</dt>
                  <dd className="readout-value">{row.value}</dd>
                </div>
              ))}
            </dl>
            <p className="readout-row font-mono text-[0.66rem] uppercase tracking-[0.12em] text-faint">
              <span className="inline-flex items-center gap-1.5">
                <ArrowDown size={12} aria-hidden="true" /> Scroll to tune
              </span>
              <span>01—06</span>
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
