/**
 * Month-precision date helpers. Keys are "YYYY-MM" strings and all math is
 * done in UTC so server and client always agree.
 */

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function monthIndex(key: string): number {
  const [year, month] = key.split("-").map(Number);
  return year * 12 + (month - 1);
}

export function monthKey(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

/** Inclusive month count, matching how LinkedIn reports tenure. */
export function monthsInclusive(start: string, end: string): number {
  return Math.max(1, monthIndex(end) - monthIndex(start) + 1);
}

export function formatSpan(months: number): string {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts: string[] = [];
  if (years) parts.push(`${years} yr${years > 1 ? "s" : ""}`);
  if (rest) parts.push(`${rest} mo${rest > 1 ? "s" : ""}`);
  return parts.join(" ") || "1 mo";
}

export function formatMonth(key: string): string {
  const index = monthIndex(key);
  return `${MONTHS[index % 12]} ${Math.floor(index / 12)}`;
}

/** Format an ISO timestamp as "Jul 2026", pinned to UTC. */
const isoFormatter = new Intl.DateTimeFormat("en", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatIsoMonth(value: string): string {
  return isoFormatter.format(new Date(value));
}
