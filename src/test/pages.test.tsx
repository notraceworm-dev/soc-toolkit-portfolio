import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "../App";
import { APPS } from "../content/apps";
import { HOME_READOUT } from "../content/film";
import { TOOLKIT_STATEMENT } from "../content/featured";

function renderAt(hash: string) {
  window.location.hash = hash;
  return render(<App />);
}

describe("home page", () => {
  it("shows the name, thesis, availability, highlights and contact links", () => {
    renderAt("#/");
    expect(screen.getByRole("heading", { level: 1, name: "Ajay Kumar Balam" })).toBeInTheDocument();
    expect(screen.getByText(/I run investigations end to end/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Available to join immediately/i).length).toBeGreaterThan(0);
    for (const row of HOME_READOUT) {
      expect(screen.getAllByText(row.label).length).toBeGreaterThan(0);
    }

    const contacts = within(screen.getByRole("list", { name: "Contact links" }));
    expect(contacts.getByRole("link", { name: /ajaykumarbalam\.soc@gmail\.com/ })).toHaveAttribute(
      "href",
      "mailto:ajaykumarbalam.soc@gmail.com",
    );
    expect(contacts.getByRole("link", { name: /linkedin/i })).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/ajay-kumar-balam",
    );
    expect(contacts.getByRole("link", { name: /github/i })).toHaveAttribute(
      "href",
      "https://github.com/notraceworm-dev",
    );
    expect(screen.queryByText(/\+91/)).toBeNull();
  });

  it("renders all six beats, the 21-tool list and the three featured demos", () => {
    const { container } = renderAt("#/");
    for (const id of ["noise", "triage", "incident", "detection", "toolkit", "hand-off"]) {
      expect(document.getElementById(`beat-${id}`)).toBeInTheDocument();
    }

    expect(
      screen.getByRole("heading", { level: 2, name: "Four surfaces, one picture." }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "How I run an incident." }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "The query is the evidence." })).toBeInTheDocument();
    for (const caption of [
      "Background · raw alerts arriving as noise",
      "Background · the same alerts grouped by evidence family",
      "Background · grouped evidence lined up in time order",
      "Background · the query lights only the matching events",
      "Background · the 21 tools as one connected set",
      "Background · everything resolved to one clear signal",
    ]) {
      expect(screen.getByText(caption)).toBeInTheDocument();
    }

    // 21 rows in the real DOM list, plus three featured "Details" links.
    expect(container.querySelectorAll('a[href^="#/apps/"]')).toHaveLength(APPS.length + 3);
    for (const app of APPS) {
      expect(screen.getAllByText(app.name).length).toBeGreaterThan(0);
    }
    expect(container.querySelectorAll('a[href^="./apps/"]')).toHaveLength(3);

    expect(screen.getByText(/where ResultType != 0/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /copy query/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: TOOLKIT_STATEMENT.title })).toBeInTheDocument();
    expect(screen.getAllByText(/SOC playbooks authored/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/SC-200/)).toBeInTheDocument();
    expect(screen.getByText(/Vaco Star of the Year/i)).toBeInTheDocument();
  });

  it("reaches a mailto link within 12 Tabs from the top of the document", async () => {
    const user = userEvent.setup();
    renderAt("#/");
    let reached = false;
    for (let i = 0; i < 12; i += 1) {
      await user.tab();
      const active = document.activeElement;
      if (active instanceof HTMLAnchorElement && active.href.startsWith("mailto:")) {
        reached = true;
        break;
      }
    }
    expect(reached).toBe(true);
  });
});

describe("experience page", () => {
  it("renders the timeline with formatted months", () => {
    renderAt("#/experience");
    expect(
      screen.getByRole("heading", { level: 1, name: /where i have done the work/i }),
    ).toBeInTheDocument();
    expect(screen.getByText("Senior Analyst - Security Operations Center")).toBeInTheDocument();
    expect(screen.getByText("Jun 2023 – Sep 2025")).toBeInTheDocument();
  });
});

describe("contact page", () => {
  beforeEach(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
    });
  });

  it("renders contact links without a form and opens external links safely", () => {
    renderAt("#/contact");
    expect(screen.getByRole("heading", { level: 1, name: "Let's talk" })).toBeInTheDocument();
    expect(document.querySelector("form")).toBeNull();

    expect(screen.getByRole("link", { name: /open email/i })).toHaveAttribute(
      "href",
      "mailto:ajaykumarbalam.soc@gmail.com",
    );
    const linkedin = screen.getByRole("link", { name: /open linkedin/i });
    expect(linkedin).toHaveAttribute("target", "_blank");
    expect(linkedin).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("copies the email address with a visible confirmation", async () => {
    renderAt("#/contact");

    fireEvent.click(screen.getByRole("button", { name: "Copy email" }));
    expect(await screen.findByText("Copied")).toBeInTheDocument();
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith("ajaykumarbalam.soc@gmail.com");
  });
});

describe("app detail page", () => {
  it("shows features, privacy and stack", () => {
    renderAt("#/apps/email-header-analyzer");
    expect(screen.getByRole("heading", { name: "What it does" })).toBeInTheDocument();
    expect(screen.getByText(/how it protects privacy/i)).toBeInTheDocument();
    expect(screen.getByText(/hashed with the local crypto API/i)).toBeInTheDocument();
    expect(screen.getAllByText("Web Worker").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Threat intel & email security").length).toBeGreaterThan(0);
  });

  it("falls back to a placeholder when the screenshot is missing", () => {
    renderAt("#/apps/email-header-analyzer");
    const image = screen.getByRole("img", { name: /screenshot of the/i });
    fireEvent.error(image);
    expect(screen.getByText(/screenshot coming when the app is published/i)).toBeInTheDocument();
  });
});
