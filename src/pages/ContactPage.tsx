import { BriefcaseBusiness, Code2, Mail, MapPin, Clock } from "lucide-react";
import { profile } from "../content/profile";
import { CopyButton } from "../components/CopyButton";

const CONTACT_CARDS = [
  {
    key: "email",
    label: "Email",
    description: "The fastest route. Include the role, team and time zone so I can reply usefully.",
    icon: Mail,
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    description: "Full history, recommendations and a message thread if email is not convenient.",
    icon: BriefcaseBusiness,
  },
  {
    key: "github",
    label: "GitHub",
    description: "Source for the toolkit apps and other small tools, with tests and READMEs.",
    icon: Code2,
  },
] as const;

export function ContactPage() {
  const { contacts } = profile;

  return (
    <div className="space-y-12">
      <header className="max-w-3xl">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-accent">Contact</p>
        <h1 className="text-3xl font-semibold tracking-tight">Let's talk</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          {profile.availability} There is no form on this site and no backend: choose whichever
          link suits you. Every address here is a placeholder until the owner replaces it.
        </p>
      </header>

      <section aria-labelledby="links-heading" className="grid gap-4 md:grid-cols-3">
        <h2 id="links-heading" className="sr-only">
          Contact links
        </h2>
        {CONTACT_CARDS.map((card) => {
          const Icon = card.icon;
          const value = contacts[card.key];
          const href = card.key === "email" ? `mailto:${value}` : value;
          const external = card.key !== "email";
          return (
            <div key={card.key} className="card flex flex-col">
              <span className="grid h-10 w-10 place-items-center rounded-lg border border-line bg-surface-2 text-accent">
                <Icon size={18} aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-sm font-semibold">{card.label}</h3>
              <p className="mt-1 break-all font-mono text-xs text-muted">{value}</p>
              <p className="mt-3 text-xs leading-relaxed text-muted">{card.description}</p>
              <div className="mt-auto flex flex-wrap gap-2 pt-5">
                <a
                  className="btn btn-primary"
                  href={href}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  Open {card.label.toLowerCase()}
                </a>
                <CopyButton value={value} label={`Copy ${card.label.toLowerCase()}`} buttonText="Copy" />
              </div>
            </div>
          );
        })}
      </section>

      <section aria-labelledby="details-heading" className="grid gap-4 lg:grid-cols-2">
        <div className="card">
          <h2 id="details-heading" className="text-base font-semibold">
            Good to know
          </h2>
          <ul className="mt-3 space-y-3 text-sm text-muted">
            <li className="flex gap-2">
              <MapPin size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
              <span>
                Based in {profile.location}. Open to remote and hybrid roles.
              </span>
            </li>
            <li className="flex gap-2">
              <Clock size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
              <span>
                I reply within two working days. For live incidents, say so in the subject and I
                will prioritise it.
              </span>
            </li>
            <li className="flex gap-2">
              <Mail size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
              <span>
                Please do not send real client data, credentials or unredacted evidence in a first
                message.
              </span>
            </li>
          </ul>
        </div>

        <div className="card">
          <h2 className="text-base font-semibold">What I am looking for</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li>Senior SOC, detection engineering or incident response roles.</li>
            <li>Teams that treat detection content and documentation as engineering work.</li>
            <li>MSSP or in-house environments with real incident ownership.</li>
            <li>Mentoring responsibilities, or the chance to build them.</li>
          </ul>
          <p className="mt-4 text-xs text-faint">
            Placeholder text — replace with your own availability and preferences.
          </p>
        </div>
      </section>

      <section className="card border-line">
        <h2 className="text-base font-semibold">About this site</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          This portfolio is a static site with hash routing, so it works from any sub-path on
          GitHub Pages. It makes no network requests at runtime: no fonts, analytics, images from a
          CDN or third-party scripts. The only external links are the contact links above, and they
          only open when you click them.
        </p>
      </section>
    </div>
  );
}
