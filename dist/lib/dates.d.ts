export type ISODate = string;
export declare function parseISO(iso: string | undefined | null): Date | null;
export declare function toISO(d: Date): ISODate;
export declare function todayISO(): ISODate;
export declare function addDays(iso: ISODate, n: number): ISODate;
/** Adds months, keeping the day where it can: 31 January plus one month is 28 or 29 February. */
export declare function addMonths(iso: ISODate, n: number): ISODate;
export declare const monthOf: (iso: ISODate) => string;
export declare const firstOfMonth: (iso: ISODate) => string;
export declare function clampDate(iso: ISODate, min?: ISODate, max?: ISODate): string;
/** The 6 × 7 days shown for a month, starting on `weekStartsOn` (0 Sunday … 6 Saturday). */
export declare function monthGrid(month: string, weekStartsOn: number): ISODate[];
export declare function formatDate(iso: ISODate, locale?: string, options?: Intl.DateTimeFormatOptions): string;
export declare function weekdayNames(locale: string | undefined, weekStartsOn: number): {
    short: string;
    long: string;
}[];
/** Reads a date people typed: "2026-12-15", "15/12/2026" or "12/15/2026" in the locale's order,
 *  "15 Dec 2026", "Dec 15 2026". Two-digit years mean 20xx. Returns null if it isn't a real date. */
export declare function parseTypedDate(text: string, locale?: string): ISODate | null;
export declare function formatTime(hhmm: string, locale?: string): string;
/** Reads "9", "930", "9:30", "9.30 pm", "21:30", "9pm". Returns "HH:MM" or null. */
export declare function parseTypedTime(text: string): string | null;
export declare function timeSlots(interval: number, min?: string, max?: string): string[];
