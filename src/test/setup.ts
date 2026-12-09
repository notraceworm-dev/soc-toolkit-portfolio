import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// jsdom does not implement scrolling; the app calls it on navigation only.
if (typeof window !== "undefined") {
  window.scrollTo = () => {};
}

// jsdom has no canvas implementation; return null instead of logging "not implemented".
if (typeof HTMLCanvasElement !== "undefined") {
  Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
    configurable: true,
    writable: true,
    value: () => null,
  });
}

afterEach(() => {
  cleanup();
  if (typeof window !== "undefined") window.location.hash = "";
});
