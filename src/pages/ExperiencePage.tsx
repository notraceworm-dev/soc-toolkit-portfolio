import { Award as AwardIcon, BadgeCheck, CalendarRange } from "lucide-react";
import { awards, certifications, experience } from "../content/experience";
import { skillGroups } from "../content/skills";
import { formatMonthRange } from "../lib/format";
import { SectionHeading } from "../components/AppCard";
import { SkillsGrid } from "../components/home/SkillsGrid";

export function ExperiencePage() {
  return (
    <div className="space-y-14">
      <header className="max-w-3xl">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-accent">
          Experience
        </p>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Where I have done the work</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          From IT support to leading P1/P2 incident response for Fortune 500 clients: enterprise
          and MSSP SOC roles since 2020.
        </p>
      </header>

      <section aria-labelledby="timeline-heading">
        <SectionHeading id="timeline-heading" eyebrow="Roles" title="Timeline">
          Ordered as written in the data file. Dates are shown as month and year; no time zone is
          involved because no times of day are stored.
        </SectionHeading>

        <ol className="relative list-none space-y-5 border-l border-line pl-6">
          {experience.map((entry) => (
            <li key={`${entry.role}-${entry.start}`} className="relative">
              <span
                className="absolute -left-[1.83rem] top-6 h-2.5 w-2.5 rounded-full border-2 border-bg bg-accent"
                aria-hidden="true"
              />
              <div className="card">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-base font-semibold">{entry.role}</h3>
                  <p className="inline-flex items-center gap-1.5 font-mono text-xs text-muted">
                    <CalendarRange size={13} aria-hidden="true" />
                    {formatMonthRange(entry.start, entry.end)}
                  </p>
                </div>
                <p className="mt-1 text-sm text-accent">
                  {entry.organisation} <span className="text-faint">·</span>{" "}
                  <span className="text-muted">{entry.location}</span>
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted">{entry.summary}</p>
                <ul className="mt-3 space-y-1.5">
                  {entry.achievements.map((achievement) => (
                    <li key={achievement} className="flex gap-2 text-sm text-muted">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                      <span>{achievement}</span>
                    </li>
                  ))}
                </ul>
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {entry.tags.map((tag) => (
                    <li key={tag} className="badge badge-neutral">
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <SkillsGrid groups={skillGroups} />

      <section aria-labelledby="certs-heading">
        <SectionHeading id="certs-heading" eyebrow="Credentials" title="Certifications">
          Microsoft and CompTIA security certifications.
        </SectionHeading>
        <div className="grid gap-4 md:grid-cols-2">
          {certifications.map((cert) => (
            <div key={`${cert.name}-${cert.year}`} className="card flex gap-3">
              <BadgeCheck size={20} className="mt-0.5 shrink-0 text-ok" aria-hidden="true" />
              <div>
                <h3 className="text-sm font-semibold">{cert.name}</h3>
                <p className="mt-1 text-xs text-muted">
                  {cert.issuer}
                  {cert.year ? ` · ${cert.year}` : ""}
                </p>
                {cert.note ? <p className="mt-2 text-xs text-faint">{cert.note}</p> : null}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="awards-heading">
        <SectionHeading id="awards-heading" eyebrow="Recognition" title="Awards">
          Recognition from client engagements.
        </SectionHeading>
        {awards.length === 0 ? (
          <p className="text-sm text-muted">No awards added yet.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {awards.map((award) => (
              <div key={`${award.name}-${award.year}`} className="card flex gap-3">
                <AwardIcon size={20} className="mt-0.5 shrink-0 text-sev-medium" aria-hidden="true" />
                <div>
                  <h3 className="text-sm font-semibold">{award.name}</h3>
                  <p className="mt-1 text-xs text-muted">
                    {award.issuer}
                    {award.year ? ` · ${award.year}` : ""}
                  </p>
                  {award.note ? <p className="mt-2 text-xs text-faint">{award.note}</p> : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
