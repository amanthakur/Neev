"use client";

import { useId, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import {
  addDays,
  addMonths,
  clampDate,
  formatDate,
  formatTime,
  monthGrid,
  monthOf,
  parseISO,
  parseTypedDate,
  parseTypedTime,
  timeSlots,
  todayISO,
  weekdayNames,
  type ISODate,
} from "../lib/dates.ts";
import { arrowKey, useControllable, useFloating, useIsoLayoutEffect, useOutsidePress } from "../lib/hooks.ts";
import { Icon } from "../lib/icons.tsx";

/* Today is only read in the browser, so a page built on one day and opened on another hydrates
   without a mismatch. */
const noSubscribe = () => () => {};
function useToday(): ISODate | null {
  return useSyncExternalStore(noSubscribe, todayISO, () => null);
}

/* ---------- Calendar ---------- */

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
export function Calendar({
  value,
  defaultValue = null,
  onChange,
  defaultMonth,
  min,
  max,
  isDisabled,
  weekStartsOn = 1,
  locale,
  autoFocus,
  className,
  onEscape,
}: CalendarProps) {
  const tr = useLabels();
  const [selected, setSelected] = useControllable<ISODate | null>(value, defaultValue, (d) => d && onChange?.(d));
  const today = useToday();
  const [focusDate, setFocusDate] = useState<ISODate | null>(selected ?? (defaultMonth ? `${defaultMonth}-01` : null));
  const active = focusDate ?? selected ?? (today ? clampDate(today, min, max) : null);
  const month = active ? monthOf(active) : null;
  const grid = useRef<HTMLTableElement>(null);
  const moved = useRef(false);
  const headingId = useId();

  const blocked = (d: ISODate) => (min !== undefined && d < min) || (max !== undefined && d > max) || !!isDisabled?.(d);

  useIsoLayoutEffect(() => {
    if (!moved.current && !autoFocus) return;
    moved.current = false;
    grid.current?.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus();
  }, [active, autoFocus]);

  const move = (to: ISODate) => {
    moved.current = true;
    setFocusDate(clampDate(to, min, max));
  };

  const onKey = (e: KeyboardEvent) => {
    if (!active) return;
    const keys: Record<string, () => ISODate> = {
      ArrowLeft: () => addDays(active, -1),
      ArrowRight: () => addDays(active, 1),
      ArrowUp: () => addDays(active, -7),
      ArrowDown: () => addDays(active, 7),
      PageUp: () => addMonths(active, e.shiftKey ? -12 : -1),
      PageDown: () => addMonths(active, e.shiftKey ? 12 : 1),
      Home: () => addDays(active, -((parseISO(active)!.getDay() - weekStartsOn + 7) % 7)),
      End: () => addDays(active, 6 - ((parseISO(active)!.getDay() - weekStartsOn + 7) % 7)),
    };
    const go = keys[arrowKey(e)];
    if (go) {
      e.preventDefault();
      move(go());
    } else if (e.key === "Escape" && onEscape) {
      e.preventDefault();
      e.stopPropagation();
      onEscape();
    }
  };

  const names = useMemo(() => weekdayNames(locale, weekStartsOn), [locale, weekStartsOn]);
  const days = month ? monthGrid(month, weekStartsOn) : [];
  const title = month ? formatDate(`${month}-01`, locale, { month: "long", year: "numeric" }) : "";
  const fullDate = (d: ISODate) => formatDate(d, locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (
    <div className={cx("nv-calendar", className)}>
      <div className="nv-calendar__head">
        <button type="button" className="nv-calendar__nav" aria-label={tr("Previous month")} onClick={() => active && setFocusDate(addMonths(active, -1))}>
          <Icon name="chevron-left" />
        </button>
        <div id={headingId} className="nv-calendar__title" aria-live="polite">
          {title}
        </div>
        <button type="button" className="nv-calendar__nav" aria-label={tr("Next month")} onClick={() => active && setFocusDate(addMonths(active, 1))}>
          <Icon name="chevron-right" />
        </button>
      </div>
      <table ref={grid} role="grid" aria-labelledby={headingId} className="nv-calendar__grid" onKeyDown={onKey}>
        <thead>
          <tr>
            {names.map((n) => (
              <th key={n.long} scope="col" abbr={n.long}>
                {n.short.slice(0, 2)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: days.length / 7 }, (_, w) => (
            <tr key={w}>
              {days.slice(w * 7, w * 7 + 7).map((d) => {
                const outside = monthOf(d) !== month;
                const off = blocked(d);
                const isSel = d === selected;
                return (
                  <td key={d} role="gridcell" aria-selected={isSel}>
                    <button
                      type="button"
                      tabIndex={d === active ? 0 : -1}
                      className="nv-calendar__day"
                      data-outside={outside ? "" : undefined}
                      data-today={d === today ? "" : undefined}
                      aria-current={d === today ? "date" : undefined}
                      aria-disabled={off || undefined}
                      aria-label={fullDate(d)}
                      onClick={() => {
                        if (off) return;
                        setFocusDate(d);
                        setSelected(d);
                      }}
                    >
                      {Number(d.slice(8))}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- Shared field shell ---------- */

function FieldShell({ invalid, disabled, className, children }: { invalid?: boolean; disabled?: boolean; className?: string; children: ReactNode }) {
  return (
    <div className={cx("nv-picker", className)} data-invalid={invalid ? "" : undefined} data-disabled={disabled ? "" : undefined}>
      {children}
    </div>
  );
}

/* ---------- DatePicker ---------- */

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
export function DatePicker({
  id,
  name,
  value,
  defaultValue = null,
  onChange,
  min,
  max,
  isDisabled,
  weekStartsOn,
  locale,
  placeholder,
  disabled,
  required,
  invalid,
  className,
  ...aria
}: DatePickerProps) {
  const tr = useLabels();
  invalid = invalid || aria["aria-invalid"] === true || aria["aria-invalid"] === "true";
  const [date, setDate] = useControllable<ISODate | null>(value, defaultValue, onChange);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const [badText, setBadText] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const shell = useRef<HTMLDivElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const popupId = useId();
  const hintId = useId();
  const pos = useFloating(open, shell, popup, { align: "start" });
  useOutsidePress(open, [popup, shell], () => setOpen(false));
  // After the popup is in the top layer, move focus to the selected date (or today).
  useIsoLayoutEffect(() => {
    if (open) popup.current?.querySelector<HTMLButtonElement>('.nv-calendar__day[tabindex="0"]')?.focus();
  }, [open]);

  const commit = (text: string) => {
    setDraft(null);
    if (!text.trim()) {
      setBadText(false);
      setDate(null);
      return;
    }
    const parsed = parseTypedDate(text, locale);
    const ok = parsed && !((min && parsed < min) || (max && parsed > max) || isDisabled?.(parsed));
    setBadText(!ok);
    if (ok) setDate(parsed);
  };

  const close = (focusInput = true) => {
    setOpen(false);
    if (focusInput) input.current?.focus();
  };

  const example = formatDate("2026-12-15", locale);
  return (
    <FieldShell invalid={invalid || badText} disabled={disabled} className={cx("nv-datepicker", className)}>
      <div ref={shell} className="nv-picker__field">
        <input
          ref={input}
          id={id}
          role="combobox"
          className="nv-picker__input"
          value={draft ?? (date ? formatDate(date, locale) : "")}
          placeholder={placeholder ?? `e.g. ${example}`}
          disabled={disabled}
          required={required}
          aria-invalid={invalid || badText || undefined}
          aria-describedby={cx(aria["aria-describedby"], badText && hintId) || undefined}
          aria-labelledby={aria["aria-labelledby"]}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? popupId : undefined}
          autoComplete="off"
          onChange={(e) => setDraft(e.target.value)}
          onBlur={(e) => draft !== null && commit(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && draft !== null) {
              e.preventDefault();
              commit(draft);
            } else if (e.key === "ArrowDown" || (e.key === "ArrowDown" && e.altKey)) {
              e.preventDefault();
              setOpen(true);
            } else if (e.key === "Escape" && open) {
              e.preventDefault();
              setOpen(false);
            }
          }}
        />
        <button type="button" className="nv-picker__button" aria-label={open ? tr("Close calendar") : tr("Choose a date")} disabled={disabled} onClick={() => setOpen((o) => !o)} tabIndex={-1}>
          <Icon name="calendar" />
        </button>
        {name && <input type="hidden" name={name} value={date ?? ""} />}
      </div>
      {badText && (
        <p id={hintId} className="nv-picker__hint">
          {tr("Enter a date like")} {example}
          {min || max ? tr(", between {from} and {to}", { from: min ? formatDate(min, locale) : tr("any date"), to: max ? formatDate(max, locale) : tr("any date") }) : ""}.
        </p>
      )}
      <div ref={popup} id={popupId} popover="manual" role="dialog" aria-label={tr("Choose a date")} className="nv-picker__popup" style={{ top: pos.top, left: pos.left }}>
        {open && (
          <Calendar
            value={date}
            onChange={(d) => {
              setDate(d);
              setBadText(false);
              setDraft(null);
              close();
            }}
            min={min}
            max={max}
            isDisabled={isDisabled}
            weekStartsOn={weekStartsOn}
            locale={locale}
            onEscape={() => close()}
          />
        )}
      </div>
    </FieldShell>
  );
}

/* ---------- TimePicker ---------- */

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
export function TimePicker({
  id,
  name,
  value,
  defaultValue = null,
  onChange,
  interval = 30,
  min,
  max,
  locale,
  placeholder,
  disabled,
  required,
  invalid,
  className,
  ...aria
}: TimePickerProps) {
  const tr = useLabels();
  invalid = invalid || aria["aria-invalid"] === true || aria["aria-invalid"] === "true";
  const [time, setTime] = useControllable<string | null>(value, defaultValue, onChange);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [badText, setBadText] = useState(false);
  const shell = useRef<HTMLDivElement>(null);
  const popup = useRef<HTMLUListElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();
  const hintId = useId();
  const pos = useFloating(open, shell, popup, { align: "start" });
  useOutsidePress(open, [popup, shell], () => setOpen(false));

  const slots = useMemo(() => timeSlots(interval, min, max), [interval, min, max]);
  const query = draft?.trim().toLowerCase() ?? "";
  const shown = query ? slots.filter((s) => formatTime(s, locale).toLowerCase().replace(/\s/g, "").startsWith(query.replace(/\s/g, "")) || s.startsWith(query)) : slots;
  const list = shown.length ? shown : slots;

  // When the list opens, start on the selected time, or the nearest one after it.
  const openList = () => {
    const i = time ? Math.max(0, list.findIndex((s) => s >= time)) : -1;
    setActiveIndex(i);
    setOpen(true);
  };

  useIsoLayoutEffect(() => {
    if (!open || activeIndex < 0) return;
    popup.current?.children[activeIndex]?.scrollIntoView?.({ block: "nearest" });
  }, [open, activeIndex]);

  const choose = (s: string) => {
    setTime(s);
    setDraft(null);
    setBadText(false);
    setOpen(false);
  };

  const commit = (text: string) => {
    setDraft(null);
    if (!text.trim()) {
      setBadText(false);
      setTime(null);
      return;
    }
    const t = parseTypedTime(text);
    const ok = t && !(min && t < min) && !(max && t > max);
    setBadText(!ok);
    if (ok) setTime(t);
  };

  return (
    <FieldShell invalid={invalid || badText} disabled={disabled} className={cx("nv-timepicker", className)}>
      <div ref={shell} className="nv-picker__field">
        <input
          ref={input}
          id={id}
          role="combobox"
          className="nv-picker__input"
          value={draft ?? (time ? formatTime(time, locale) : "")}
          placeholder={placeholder ?? `e.g. ${formatTime("09:30", locale)}`}
          disabled={disabled}
          required={required}
          aria-invalid={invalid || badText || undefined}
          aria-describedby={cx(aria["aria-describedby"], badText && hintId) || undefined}
          aria-labelledby={aria["aria-labelledby"]}
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
          autoComplete="off"
          onChange={(e) => {
            setDraft(e.target.value);
            setActiveIndex(0);
            setOpen(true);
          }}
          onClick={() => (open ? setOpen(false) : openList())}
          onBlur={(e) => {
            if (popup.current?.contains(e.relatedTarget as Node)) return;
            if (draft !== null) commit(e.target.value);
            setOpen(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              if (!open) return openList();
              const dir = e.key === "ArrowDown" ? 1 : -1;
              setActiveIndex((i) => Math.min(list.length - 1, Math.max(0, i + dir)));
            } else if (e.key === "Enter") {
              if (open && activeIndex >= 0 && list[activeIndex]) {
                e.preventDefault();
                choose(list[activeIndex]);
              } else if (draft !== null) {
                e.preventDefault();
                commit(draft);
              }
            } else if (e.key === "Escape") {
              if (open) {
                e.preventDefault();
                setOpen(false);
              } else if (draft !== null) setDraft(null);
            }
          }}
        />
        <span className="nv-picker__button" aria-hidden="true">
          <Icon name="clock" />
        </span>
        {name && <input type="hidden" name={name} value={time ?? ""} />}
      </div>
      {badText && (
        <p id={hintId} className="nv-picker__hint">
          {tr("Enter a time like")} {formatTime("09:30", locale)}
          {min || max ? tr(", between {from} and {to}", { from: formatTime(min ?? "00:00", locale), to: formatTime(max ?? "23:59", locale) }) : ""}.
        </p>
      )}
      <ul ref={popup} id={listId} role="listbox" aria-label={tr("Times")} popover="manual" className="nv-listbox nv-picker__popup" style={{ top: pos.top, left: pos.left }}>
        {open &&
          list.map((s, i) => (
            <li
              key={s}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={s === time}
              data-active={i === activeIndex ? "" : undefined}
              className="nv-listbox__option"
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => {
                choose(s);
                input.current?.focus();
              }}
              onPointerMove={() => setActiveIndex(i)}
            >
              <span className="nv-listbox__label">{formatTime(s, locale)}</span>
              {s === time && <Icon name="check" />}
            </li>
          ))}
      </ul>
    </FieldShell>
  );
}

/* ---------- DateTimePicker ---------- */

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
export function DateTimePicker({ id, name, value, defaultValue = null, onChange, min, max, interval, locale, disabled, invalid, label, className }: DateTimePickerProps) {
  const tr = useLabels();
  const [v, setV] = useControllable<string | null>(value, defaultValue, onChange);
  const [date, time] = v ? v.split("T") : [null, null];
  const fallbackId = useId();
  const base = id ?? fallbackId;
  const update = (d: string | null, t: string | null) => setV(d ? `${d}T${t ?? "00:00"}` : null);
  return (
    <div className={cx("nv-datetime", className)} role="group" aria-label={label}>
      <span id={`${base}-dl`} className="nv-sr-only">
        {label} {tr("date")}
      </span>
      <span id={`${base}-tl`} className="nv-sr-only">
        {label} {tr("time")}
      </span>
      <DatePicker id={base} value={date} onChange={(d) => update(d, time)} min={min} max={max} locale={locale} disabled={disabled} invalid={invalid} aria-labelledby={`${base}-dl`} />
      <TimePicker value={time} onChange={(t) => update(date, t)} interval={interval} locale={locale} disabled={disabled || !date} invalid={invalid} aria-labelledby={`${base}-tl`} />
      {name && <input type="hidden" name={name} value={v ?? ""} />}
    </div>
  );
}
