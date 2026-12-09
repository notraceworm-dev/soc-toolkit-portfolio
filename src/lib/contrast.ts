/**
 * WCAG 2.x contrast maths for the Signal Room palette. Used by a unit test so
 * the token set cannot silently drift below AA.
 */

export interface Rgb {
  r: number;
  g: number;
  b: number;
}

export const SIGNAL_ROOM = {
  bg: "#070B10",
  surface: "#0C1219",
  surfaceRaised: "#111A24",
  line: "#17212C",
  fg: "#E8EEF6",
  muted: "#8C9AAB",
  faint: "#7A879E",
  accent: "#3BE0C0",
  accentFg: "#04121C",
  amber: "#F5B54A",
  critical: "#FF5D5D",
  info: "#7FB2FF",
} as const;

/** Parses #rgb or #rrggbb (case-insensitive). Returns null for anything else. */
export function parseHex(hex: string): Rgb | null {
  const value = hex.trim();
  const short = /^#([0-9a-f]{3})$/i.exec(value);
  if (short?.[1]) {
    const [r, g, b] = short[1].split("");
    return {
      r: Number.parseInt(`${r}${r}`, 16),
      g: Number.parseInt(`${g}${g}`, 16),
      b: Number.parseInt(`${b}${b}`, 16),
    };
  }
  const long = /^#([0-9a-f]{6})$/i.exec(value);
  if (long?.[1]) {
    return {
      r: Number.parseInt(long[1].slice(0, 2), 16),
      g: Number.parseInt(long[1].slice(2, 4), 16),
      b: Number.parseInt(long[1].slice(4, 6), 16),
    };
  }
  return null;
}

function linearise(channel: number): number {
  const c = Math.min(255, Math.max(0, channel)) / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(rgb: Rgb): number {
  return 0.2126 * linearise(rgb.r) + 0.7152 * linearise(rgb.g) + 0.0722 * linearise(rgb.b);
}

/** Contrast ratio (1-21) between two hex colours, or null if either is invalid. */
export function contrastRatio(foreground: string, background: string): number | null {
  const a = parseHex(foreground);
  const b = parseHex(background);
  if (!a || !b) return null;
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const light = Math.max(la, lb);
  const dark = Math.min(la, lb);
  return (light + 0.05) / (dark + 0.05);
}

/** Rounds to two decimals for stable reporting. */
export function ratio(foreground: string, background: string): number {
  const value = contrastRatio(foreground, background);
  return value === null ? 0 : Math.round(value * 100) / 100;
}
