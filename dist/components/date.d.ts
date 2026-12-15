import { type ISODate } from "../lib/dates.ts";
export type CalendarProps = {
    value?: ISODate | null;
    defaultValue?: ISODate | null;
    onChange?: (date: ISODate) => void;
    /** The month shown first, as "2026-12". Defaults to the selected date's month, or this month. */
    defaultMonth?: string;
    /** Earliest and latest dates people can pick. */
    min?: ISODate;
    max?: ISODate;
    /** Return true to block a date, like weekends or holidays. */
    isDisabled?: (date: ISODate) => boolean;
    /** 0 is Sunday, 1 is Monday. */
    weekStartsOn?: number;
    /** A BCP 47 locale like "en-IN". Defaults to the browser's. */
    locale?: string;
    /** Moves focus to the selected date (or today) when it appears. The date picker uses this. */
    autoFocus?: boolean;
    className?: string;
    /** Called on Escape, so a popup holding the calendar can close. */
    onEscape?: () => void;
};
/** A month of dates to pick from. Arrow keys move by day and week, Page Up and Page Down by month
 *  (with Shift, by year), Home and End to the start and end of the week. */
export declare function Calendar({ value, defaultValue, onChange, defaultMonth, min, max, isDisabled, weekStartsOn, locale, autoFocus, className, onEscape, }: CalendarProps): import("react").JSX.Element;
export type DatePickerProps = {
    id?: string;
    /** Submitted with forms as an ISO date. */
    name?: string;
    value?: ISODate | null;
    defaultValue?: ISODate | null;
    onChange?: (date: ISODate | null) => void;
    min?: ISODate;
    max?: ISODate;
    isDisabled?: (date: ISODate) => boolean;
    weekStartsOn?: number;
    locale?: string;
    placeholder?: string;
    disabled?: boolean;
    required?: boolean;
    invalid?: boolean;
    "aria-describedby"?: string;
    /** Same as `invalid`; the Field component sets it. */
    "aria-invalid"?: boolean | "true" | "false";
    "aria-labelledby"?: string;
    className?: string;
};
/** A date field. People can type a date in their own format or pick one from a calendar.
 *  Its value is an ISO date like "2026-12-15", whatever the display format. */
export declare function DatePicker({ id, name, value, defaultValue, onChange, min, max, isDisabled, weekStartsOn, locale, placeholder, disabled, required, invalid, className, ...aria }: DatePickerProps): import("react").JSX.Element;
export type TimePickerProps = {
    id?: string;
    name?: string;
    /** "HH:MM" in 24 hours, like "14:30". */
    value?: string | null;
    defaultValue?: string | null;
    onChange?: (time: string | null) => void;
    /** Minutes between suggested times. */
    interval?: number;
    /** Earliest and latest times, "HH:MM". */
    min?: string;
    max?: string;
    locale?: string;
    placeholder?: string;
    disabled?: boolean;
    required?: boolean;
    invalid?: boolean;
    "aria-describedby"?: string;
    /** Same as `invalid`; the Field component sets it. */
    "aria-invalid"?: boolean | "true" | "false";
    "aria-labelledby"?: string;
    className?: string;
};
/** A time field with a list of suggested times. People can also type any time: "9:30", "930pm",
 *  "21:30". Its value is "HH:MM" in 24 hours; the display follows the locale. */
export declare function TimePicker({ id, name, value, defaultValue, onChange, interval, min, max, locale, placeholder, disabled, required, invalid, className, ...aria }: TimePickerProps): import("react").JSX.Element;
export type DateTimePickerProps = {
    id?: string;
    name?: string;
    /** "2026-12-15T14:30", local time with no zone. */
    value?: string | null;
    defaultValue?: string | null;
    onChange?: (value: string | null) => void;
    min?: ISODate;
    max?: ISODate;
    interval?: number;
    locale?: string;
    disabled?: boolean;
    invalid?: boolean;
    /** Names both fields, like "Delivery". The date and time fields get "date" and "time" after it. */
    label: string;
    className?: string;
};
/** A date and a time side by side, for one moment like a delivery slot. */
export declare function DateTimePicker({ id, name, value, defaultValue, onChange, min, max, interval, locale, disabled, invalid, label, className }: DateTimePickerProps): import("react").JSX.Element;
