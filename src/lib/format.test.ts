import { describe, expect, it } from "vitest";
import { formatMonth, formatMonthRange, joinWithAnd } from "./format";

describe("formatMonth", () => {
  it("formats valid months", () => {
    expect(formatMonth("2022-01")).toBe("Jan 2022");
    expect(formatMonth("2026-12")).toBe("Dec 2026");
  });

  it("passes Present through", () => {
    expect(formatMonth("Present")).toBe("Present");
  });

  it("returns invalid input unchanged", () => {
    expect(formatMonth("2022-13")).toBe("2022-13");
    expect(formatMonth("January 2022")).toBe("January 2022");
    expect(formatMonth("")).toBe("");
  });
});

describe("formatMonthRange", () => {
  it("uses an en dash between the formatted months", () => {
    expect(formatMonthRange("2022-01", "Present")).toBe("Jan 2022 – Present");
    expect(formatMonthRange("2020-03", "2021-06")).toBe("Mar 2020 – Jun 2021");
  });
});

describe("joinWithAnd", () => {
  it("handles zero, one, two and many values", () => {
    expect(joinWithAnd([])).toBe("");
    expect(joinWithAnd(["one"])).toBe("one");
    expect(joinWithAnd(["one", "two"])).toBe("one and two");
    expect(joinWithAnd(["one", "two", "three"])).toBe("one, two and three");
  });
});
