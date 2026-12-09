import type { Award, Certification, SkillGroup } from "../../content/types";
import { SectionHeading } from "../AppCard";
import { Award as AwardIcon, BadgeCheck } from "lucide-react";

export function SkillsGrid({ groups }: { groups: SkillGroup[] }) {
  return (
    <section aria-labelledby="skills-heading">
      <SectionHeading id="skills-heading" eyebrow="Skills" title="What I work with">
        The tools and techniques I use day to day across SIEM, endpoint, email, identity and
        cloud investigations.
      </SectionHeading>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {groups.map((group) => (
          <div key={group.name} className="card">
            <h3 className="text-sm font-semibold text-fg">{group.name}</h3>
            <p className="mt-1 text-xs leading-relaxed text-muted">{group.summary}</p>
            <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={`${group.name} skills`}>
              {group.skills.map((skill) => (
                <li
                  key={skill}
                  className="rounded-md border border-line bg-surface-2 px-2 py-0.5 text-xs text-fg"
                >
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Credentials({
  certifications,
  awards,
}: {
  certifications: Certification[];
  awards: Award[];
}) {
  return (
    <section aria-labelledby="credentials-heading">
      <SectionHeading id="credentials-heading" eyebrow="Credentials" title="Certifications & awards">
        Industry certifications and recognition from client engagements.
      </SectionHeading>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card">
          <h3 className="card-title">Certifications</h3>
          <ul className="space-y-3">
            {certifications.map((cert) => (
              <li key={`${cert.name}-${cert.year}`} className="flex gap-3">
                <BadgeCheck size={18} className="mt-0.5 shrink-0 text-ok" aria-hidden="true" />
                <div>
                  <p className="text-sm font-medium text-fg">{cert.name}</p>
                  <p className="text-xs text-muted">
                    {cert.issuer}
                    {cert.year ? ` · ${cert.year}` : ""}
                    {cert.note ? ` · ${cert.note}` : ""}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="card">
          <h3 className="card-title">Awards</h3>
          {awards.length === 0 ? (
            <p className="text-sm text-muted">No awards added yet.</p>
          ) : (
            <ul className="space-y-3">
              {awards.map((award) => (
                <li key={`${award.name}-${award.year}`} className="flex gap-3">
                  <AwardIcon size={18} className="mt-0.5 shrink-0 text-sev-medium" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-medium text-fg">{award.name}</p>
                    <p className="text-xs text-muted">
                      {award.issuer}
                      {award.year ? ` · ${award.year}` : ""}
                      {award.note ? ` · ${award.note}` : ""}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
