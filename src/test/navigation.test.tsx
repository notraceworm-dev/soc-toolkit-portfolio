import { act, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "../App";

function renderAt(hash: string) {
  window.location.hash = hash;
  return render(<App />);
}

describe("hash routing", () => {
  it("renders the home page at #/", () => {
    renderAt("#/");
    expect(screen.getByRole("heading", { level: 1, name: "Ajay Kumar Balam" })).toBeInTheDocument();
    expect(screen.getAllByText("Privacy: runs locally").length).toBeGreaterThan(0);
  });

  it("renders the toolkit at #/toolkit", () => {
    renderAt("#/toolkit");
    expect(
      screen.getByRole("heading", { level: 1, name: /21 apps for the analyst's day/i }),
    ).toBeInTheDocument();
  });

  it("renders an app page for a known slug", () => {
    renderAt("#/apps/ioc-extractor");
    expect(
      screen.getByRole("heading", { level: 1, name: "IOC Extractor & Converter" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /open demo/i })).toHaveAttribute(
      "href",
      "./apps/ioc-extractor/",
    );
  });

  it("shows a friendly not-found page for an unknown slug", () => {
    renderAt("#/apps/not-a-real-app");
    expect(screen.getByRole("heading", { level: 1, name: /that page is not here/i })).toBeInTheDocument();
    expect(screen.getByText("/apps/not-a-real-app")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /browse the toolkit/i })).toHaveAttribute(
      "href",
      "#/toolkit",
    );
  });

  it("shows a friendly not-found page for an unknown path", () => {
    renderAt("#/does-not-exist");
    expect(screen.getByText("/does-not-exist")).toBeInTheDocument();
  });

  it("navigates when the hash changes", async () => {
    renderAt("#/");
    expect(screen.getByRole("heading", { level: 1, name: "Ajay Kumar Balam" })).toBeInTheDocument();

    act(() => {
      window.location.hash = "#/experience";
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });

    expect(
      await screen.findByRole("heading", { level: 1, name: /where i have done the work/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Experience" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("marks Toolkit active on an app page", () => {
    renderAt("#/apps/playbook-runner");
    expect(screen.getByRole("link", { name: "Toolkit" })).toHaveAttribute("aria-current", "page");
  });
});
