import { Award, BadgeCheck, BriefcaseBusiness, Code2, Mail } from "lucide-react";
import { awards, certifications } from "../../content/experience";
import { profile } from "../../content/profile";
import { BeatPoster } from "../BeatPoster";
import { useShowPoster } from "../PosterContext";
import { BEATS } from "../beats";

export function HandoffBeat() {
  const meta = BEATS[5]!;
  const showPoster = useShowPoster();

  return (
    <section id="beat-hand-off" className="beat" aria-labelledby="beat-hand-off-heading">
      {showPoster ? <BeatPoster id="point" /> : null}
      <div className="beat-scrim" aria-hidden="true" />
      <div className="beat-inner">
        <div className="max-w-3xl">
          <div className="beat-meta">
            <p className="eyebrow">
              {meta.number} / {meta.eyebrow}
            </p>
          </div>
          <h2 id="beat-hand-off-heading" className="display-lg">
            {meta.headline}
          </h2>
          <p className="lead mt-5">{meta.body}</p>
          <p className="beat-caption">{meta.caption}</p>
        </div>

        <div className="handoff-grid mt-10">
          <div>
            <p className="readout-label mb-2">Certifications</p>
            <ul>
              {certifications.map((certification) => (
                <li key={certification.name}>
                  <span className="inline-flex items-start gap-2">
                    <BadgeCheck size={15} className="mt-1 shrink-0 text-signal" aria-hidden="true" />
                    <span>
                      <strong>{certification.name}</strong>
                      {certification.issuer}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="readout-label mb-2">Recognition</p>
            <ul>
              {awards.map((award) => {
                const detail = award.note
                  ? award.year && !award.note.includes(award.year)
                    ? `${award.year} · ${award.note}`
                    : award.note
                  : award.year;
                return (
                  <li key={`${award.name}-${award.year}`}>
                    <span className="inline-flex items-start gap-2">
                      <Award size={15} className="mt-1 shrink-0 text-amber" aria-hidden="true" />
                      <span>
                        <strong>{award.name}</strong>
                        <span className="block">{award.issuer}</span>
                        {detail ? <span className="block">{detail}</span> : null}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <p className="mt-8 max-w-xl text-sm leading-relaxed text-muted">{profile.availability}</p>

        <div className="contact-row mt-5">
          <a className="btn btn-primary" href={`mailto:${profile.contacts.email}`}>
            <Mail size={15} aria-hidden="true" /> {profile.contacts.email}
          </a>
          <a
            className="btn"
            href={profile.contacts.linkedin}
            target="_blank"
            rel="noopener noreferrer"
          >
            <BriefcaseBusiness size={15} aria-hidden="true" /> LinkedIn
          </a>
          {profile.contacts.github ? (
            <a
              className="btn"
              href={profile.contacts.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Code2 size={15} aria-hidden="true" /> GitHub
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
