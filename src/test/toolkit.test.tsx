import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { App } from "../App";

function renderToolkit() {
  window.location.hash = "#/toolkit";
  return render(<App />);
}

describe("toolkit search and filters", () => {
  it("filters by free-text search and clears it", async () => {
    const user = userEvent.setup();
    renderToolkit();

    const search = screen.getByLabelText("Search apps");
    await user.type(search, "dmarc");

    expect(screen.getByText(/of 21 apps match/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /SPF, DKIM & DMARC/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /SOC Interview Question Bank/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /clear filters/i }));
    expect(screen.getByText(/showing all 21 apps/i)).toBeInTheDocument();
  });

  it("filters by group facet with live counts", async () => {
    const user = userEvent.setup();
    renderToolkit();

    await user.click(screen.getByLabelText(/Team & mentoring/));
    expect(screen.getByText("2 of 21 apps match")).toBeInTheDocument();

    expect(screen.getByRole("link", { name: /Training Simulator/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Interview Question Bank/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /IOC Extractor/i })).not.toBeInTheDocument();
  });

  it("combines a tag filter with search", async () => {
    const user = userEvent.setup();
    const { container } = renderToolkit();

    await user.type(screen.getByLabelText("Search apps"), "incident");
    await user.click(screen.getByLabelText(/^React \(/));

    expect(container.querySelectorAll('a[href^="#/apps/"]').length).toBeGreaterThan(0);
    expect(screen.queryByText(/No apps match/i)).not.toBeInTheDocument();
  });

  it("shows the empty state when nothing matches and recovers", async () => {
    const user = userEvent.setup();
    renderToolkit();

    await user.type(screen.getByLabelText("Search apps"), "zzzz-no-match");
    expect(screen.getByText(/no apps match that combination/i)).toBeInTheDocument();

    const clearButtons = screen.getAllByRole("button", { name: /clear filters/i });
    await user.click(clearButtons[clearButtons.length - 1]!);
    expect(screen.getByText(/showing all 21 apps/i)).toBeInTheDocument();
  });

  it("focuses the search box with the / shortcut", async () => {
    const user = userEvent.setup();
    renderToolkit();
    const search = screen.getByLabelText("Search apps");
    expect(search).not.toHaveFocus();
    await user.keyboard("/");
    expect(search).toHaveFocus();
  });

  it("opens an app page from a result card", async () => {
    const user = userEvent.setup();
    renderToolkit();

    const card = screen.getByRole("link", { name: /IOC Extractor & Converter:/i });
    await user.click(card);
    expect(window.location.hash).toBe("#/apps/ioc-extractor");
  });

  it("renders the group badge on each card", () => {
    renderToolkit();
    const card = screen.getByRole("link", { name: /IOC Extractor & Converter:/i });
    expect(within(card).getByText("Core Workbench")).toBeInTheDocument();
  });
});
