const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Formats "2022-01" as "Jan 2022"; "Present" stays as-is. Invalid input is returned unchanged. */
export function formatMonth(value: string): string {
  if (value === "Present") return value;
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(value);
  if (!match) return value;
  const year = match[1];
  const monthIndex = Number(match[2]) - 1;
  return `${MONTHS[monthIndex]} ${year}`;
}

/** "Jan 2022 - Present" using an en dash, for the experience timeline. */
export function formatMonthRange(start: string, end: string): string {
  return `${formatMonth(start)} – ${formatMonth(end)}`;
}

/** Joins a list as "a, b and c". Used for readable privacy/summary sentences. */
export function joinWithAnd(values: string[]): string {
  if (values.length === 0) return "";
  if (values.length === 1) return values[0] ?? "";
  const head = values.slice(0, -1).join(", ");
  return `${head} and ${values[values.length - 1]}`;
}
