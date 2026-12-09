import { describe, expect, it } from "vitest";
import {
  SIGNAL_ROOM,
  contrastRatio,
  parseHex,
  ratio,
  relativeLuminance,
} from "./contrast";

describe("parseHex", () => {
  it("parses short and long hex values in either case", () => {
    expect(parseHex("#fff")).toEqual({ r: 255, g: 255, b: 255 });
    expect(parseHex("#070B10")).toEqual({ r: 7, g: 11, b: 16 });
    expect(parseHex("#3be0c0")).toEqual({ r: 59, g: 224, b: 192 });
  });

  it("rejects malformed values", () => {
    expect(parseHex("070B10")).toBeNull();
    expect(parseHex("#12345")).toBeNull();
    expect(parseHex("#gggggg")).toBeNull();
    expect(parseHex("")).toBeNull();
  });
});

describe("relativeLuminance", () => {
  it("is 0 for black and 1 for white", () => {
    expect(relativeLuminance({ r: 0, g: 0, b: 0 })).toBe(0);
    expect(relativeLuminance({ r: 255, g: 255, b: 255 })).toBe(1);
  });

  it("increases with brightness", () => {
    const dark = relativeLuminance({ r: 16, g: 16, b: 16 });
    const light = relativeLuminance({ r: 200, g: 200, b: 200 });
    expect(light).toBeGreaterThan(dark);
  });
});

describe("contrastRatio", () => {
  it("returns 21 for black on white and 1 for identical colours", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 1);
    expect(contrastRatio("#070B10", "#070B10")).toBeCloseTo(1, 5);
  });

  it("is symmetric and rejects invalid input", () => {
    expect(contrastRatio("#E8EEF6", "#070B10")).toBeCloseTo(
      contrastRatio("#070B10", "#E8EEF6") ?? 0,
      5,
    );
    expect(contrastRatio("nope", "#000000")).toBeNull();
    expect(ratio("nope", "#000000")).toBe(0);
  });
});

describe("Signal Room token contrast", () => {
  const pairs: Array<[string, string, string, number]> = [
    ["text on page", SIGNAL_ROOM.fg, SIGNAL_ROOM.bg, 4.5],
    ["muted on page", SIGNAL_ROOM.muted, SIGNAL_ROOM.bg, 4.5],
    ["muted on panel", SIGNAL_ROOM.muted, SIGNAL_ROOM.surface, 4.5],
    ["faint on panel", SIGNAL_ROOM.faint, SIGNAL_ROOM.surface, 4.5],
    ["signal on page", SIGNAL_ROOM.accent, SIGNAL_ROOM.bg, 4.5],
    ["signal on panel", SIGNAL_ROOM.accent, SIGNAL_ROOM.surface, 4.5],
    ["amber on page", SIGNAL_ROOM.amber, SIGNAL_ROOM.bg, 4.5],
    ["critical on page", SIGNAL_ROOM.critical, SIGNAL_ROOM.bg, 4.5],
    ["info on page", SIGNAL_ROOM.info, SIGNAL_ROOM.bg, 4.5],
    ["text on accent", SIGNAL_ROOM.accentFg, SIGNAL_ROOM.accent, 4.5],
  ];

  it.each(pairs)("%s meets WCAG AA", (_label, foreground, background, minimum) => {
    const value = ratio(foreground, background);
    expect(value).toBeGreaterThanOrEqual(minimum);
  });

  it("keeps the focus ring visible against the page (3:1)", () => {
    expect(ratio(SIGNAL_ROOM.accent, SIGNAL_ROOM.bg)).toBeGreaterThanOrEqual(3);
  });
});
