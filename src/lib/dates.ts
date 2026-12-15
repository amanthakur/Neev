/* Calendar dates as ISO strings ("2026-12-15"), with no time zone, so a date picked in Pune is the
   same date in London. Only formatting uses the reader's locale. */

export type ISODate = string;

export function parseISO(iso: string | undefined | null): Date | null {
  if (!iso) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return d.getMonth() === Number(m[2]) - 1 ? d : null;
}

export function toISO(d: Date): ISODate {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function todayISO(): ISODate {
  return toISO(new Date());
}

export function addDays(iso: ISODate, n: number): ISODate {
  const d = parseISO(iso)!;
  d.setDate(d.getDate() + n);
  return toISO(d);
}

/** Adds months, keeping the day where it can: 31 January plus one month is 28 or 29 February. */
export function addMonths(iso: ISODate, n: number): ISODate {
  const d = parseISO(iso)!;
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return toISO(d);
}

export const monthOf = (iso: ISODate) => iso.slice(0, 7);
export const firstOfMonth = (iso: ISODate) => `${iso.slice(0, 7)}-01`;

export function clampDate(iso: ISODate, min?: ISODate, max?: ISODate) {
  if (min && iso < min) return min;
  if (max && iso > max) return max;
  return iso;
}

/** The 6 × 7 days shown for a month, starting on `weekStartsOn` (0 Sunday … 6 Saturday). */
export function monthGrid(month: string, weekStartsOn: number): ISODate[] {
  const first = parseISO(`${month}-01`)!;
  const shift = (first.getDay() - weekStartsOn + 7) % 7;
  const start = toISO(new Date(first.getFullYear(), first.getMonth(), 1 - shift));
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

export function formatDate(iso: ISODate, locale?: string, options: Intl.DateTimeFormatOptions = { dateStyle: "medium" }) {
  const d = parseISO(iso);
  return d ? new Intl.DateTimeFormat(locale, options).format(d) : "";
}

export function weekdayNames(locale: string | undefined, weekStartsOn: number) {
  // 4 January 1970 was a Sunday.
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(1970, 0, 4 + ((i + weekStartsOn) % 7));
    return {
      short: new Intl.DateTimeFormat(locale, { weekday: "short" }).format(d),
      long: new Intl.DateTimeFormat(locale, { weekday: "long" }).format(d),
    };
  });
}

/** Reads a date people typed: "2026-12-15", "15/12/2026" or "12/15/2026" in the locale's order,
 *  "15 Dec 2026", "Dec 15 2026". Two-digit years mean 20xx. Returns null if it isn't a real date. */
export function parseTypedDate(text: string, locale?: string): ISODate | null {
  const t = text.trim();
  if (!t) return null;
  if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(t)) {
    const [y, m, d] = t.split("-").map(Number);
    return build(y, m, d);
  }
  const numeric = t.match(/^(\d{1,4})[./\-\s](\d{1,2})[./\-\s](\d{1,4})$/);
  if (numeric) {
    const order = new Intl.DateTimeFormat(locale, { year: "numeric", month: "2-digit", day: "2-digit" })
      .formatToParts(new Date(2026, 11, 15))
      .filter((p) => p.type === "day" || p.type === "month" || p.type === "year")
      .map((p) => p.type);
    const nums = [numeric[1], numeric[2], numeric[3]].map(Number);
    if (numeric[1].length === 4) return build(nums[0], nums[1], nums[2]);
    const v: Record<string, number> = {};
    order.forEach((k, i) => (v[k] = nums[i]));
    return build(v.year, v.month, v.day);
  }
  // Words: find a month name in the locale, and the two numbers around it.
  const lower = t.toLowerCase();
  let month = 0;
  for (let m = 0; m < 12 && !month; m++) {
    for (const style of ["long", "short"] as const) {
      const name = new Intl.DateTimeFormat(locale, { month: style }).format(new Date(2026, m, 1)).toLowerCase().replace(".", "");
      if (name && lower.includes(name)) {
        month = m + 1;
        break;
      }
    }
  }
  const nums = lower.match(/\d+/g)?.map(Number) ?? [];
  if (month && nums.length === 2) {
    const year = nums.find((n) => n > 31) ?? nums[1];
    const day = nums.find((n) => n !== year) ?? nums[0];
    return build(year, month, day);
  }
  return null;
}

function build(y: number, m: number, d: number): ISODate | null {
  if (!y || !m || !d) return null;
  const year = y < 100 ? 2000 + y : y;
  const iso = `${year}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  return parseISO(iso) ? iso : null;
}

/* ---------- Times, as "HH:MM" in 24 hours ---------- */

export function formatTime(hhmm: string, locale?: string) {
  const m = /^(\d{2}):(\d{2})$/.exec(hhmm);
  if (!m) return "";
  return new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }).format(new Date(2026, 0, 1, Number(m[1]), Number(m[2])));
}

/** Reads "9", "930", "9:30", "9.30 pm", "21:30", "9pm". Returns "HH:MM" or null. */
export function parseTypedTime(text: string): string | null {
  const t = text.trim().toLowerCase().replace(/\s+/g, "");
  const m = /^(\d{1,2})(?:[:.]?(\d{2}))?(am|pm|a|p)?$/.exec(t);
  if (!m) return null;
  let h = Number(m[1]);
  const min = m[2] ? Number(m[2]) : 0;
  const ap = m[3]?.[0];
  if (min > 59) return null;
  if (ap) {
    if (h < 1 || h > 12) return null;
    if (ap === "p" && h !== 12) h += 12;
    if (ap === "a" && h === 12) h = 0;
  } else if (h > 23) return null;
  return `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}

export function timeSlots(interval: number, min = "00:00", max = "23:59") {
  const out: string[] = [];
  for (let m = 0; m < 24 * 60; m += interval) {
    const s = `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
    if (s >= min && s <= max) out.push(s);
  }
  return out;
}
