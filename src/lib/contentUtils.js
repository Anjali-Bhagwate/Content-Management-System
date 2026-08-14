export const MONTHS = [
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

/** Today, normalised to midnight. Fixed reference for the mock dataset. */
export function today() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

/** Parse a `YYYY-MM-DD` string into a local Date at midnight. */
export function parseDate(value) {
  if (!value) return null;
  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

export function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatShort(value) {
  const d = parseDate(value);
  if (!d) return "—";
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export function formatLong(value) {
  const d = parseDate(value);
  if (!d) return "—";
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/**
 * Timing state derived from the planned date.
 * upcoming = future, due-today = today, delayed = past and not Done.
 */
export function timingState(item) {
  const planned = parseDate(item.plannedDate);
  if (!planned) return "upcoming";
  const now = today();
  if (isSameDay(planned, now)) return "due-today";
  if (planned > now) return "upcoming";
  if (item.status === "Done" || item.status === "Cancelled") return "past";
  return "delayed";
}

/** Effective status: past-due items that are not Done read as Delayed. */
export function effectiveStatus(item) {
  return timingState(item) === "delayed" ? "Delayed" : item.status;
}

export function sortByPlannedDate(items, direction = "asc") {
  return [...items].sort((a, b) => {
    const diff = (parseDate(a.plannedDate) ?? 0) - (parseDate(b.plannedDate) ?? 0);
    return direction === "asc" ? diff : -diff;
  });
}

export function nextContentId(items) {
  const year = new Date().getFullYear();
  const max = items.reduce((acc, item) => {
    const match = /^CNT-\d{4}-(\d+)$/.exec(item.id);
    return match ? Math.max(acc, Number(match[1])) : acc;
  }, 0);
  return `CNT-${year}-${String(max + 1).padStart(3, "0")}`;
}
