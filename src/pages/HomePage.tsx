import { profile } from "../content/profile";
import { skillGroups } from "../content/skills";
import { awards, certifications } from "../content/experience";
import { Hero } from "../components/home/Hero";
import { FeaturedToolkit } from "../components/home/FeaturedToolkit";
import { Credentials, SkillsGrid } from "../components/home/SkillsGrid";

export function HomePage() {
  return (
    <div className="space-y-16">
      <Hero profile={profile} />
      <FeaturedToolkit />
      <SkillsGrid groups={skillGroups} />
      <Credentials certifications={certifications} awards={awards} />
      <section className="card flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">Want the short version?</h2>
          <p className="mt-1 text-sm text-muted">
            The experience page has the timeline and credentials; the contact page has the links.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a className="btn" href="#/experience">
            View experience
          </a>
          <a className="btn btn-primary" href="#/contact">
            Contact me
          </a>
        </div>
      </section>
    </div>
  );
}
