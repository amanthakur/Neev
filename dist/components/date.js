"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { addDays, addMonths, clampDate, formatDate, formatTime, monthGrid, monthOf, parseISO, parseTypedDate, parseTypedTime, timeSlots, todayISO, weekdayNames, } from "../lib/dates.js";
import { arrowKey, useControllable, useFloating, useIsoLayoutEffect, useOutsidePress } from "../lib/hooks.js";
import { Icon } from "../lib/icons.js";
/* Today is only read in the browser, so a page built on one day and opened on another hydrates
   without a mismatch. */
const noSubscribe = () => () => { };
function useToday() {
    return useSyncExternalStore(noSubscribe, todayISO, () => null);
}
/** A month of dates to pick from. Arrow keys move by day and week, Page Up and Page Down by month
 *  (with Shift, by year), Home and End to the start and end of the week. */
export function Calendar({ value, defaultValue = null, onChange, defaultMonth, min, max, isDisabled, weekStartsOn = 1, locale, autoFocus, className, onEscape, }) {
    const tr = useLabels();
    const [selected, setSelected] = useControllable(value, defaultValue, (d) => d && onChange?.(d));
    const today = useToday();
    const [focusDate, setFocusDate] = useState(selected ?? (defaultMonth ? `${defaultMonth}-01` : null));
    const active = focusDate ?? selected ?? (today ? clampDate(today, min, max) : null);
    const month = active ? monthOf(active) : null;
    const grid = useRef(null);
    const moved = useRef(false);
    const headingId = useId();
    const blocked = (d) => (min !== undefined && d < min) || (max !== undefined && d > max) || !!isDisabled?.(d);
    useIsoLayoutEffect(() => {
        if (!moved.current && !autoFocus)
            return;
        moved.current = false;
        grid.current?.querySelector('button[tabindex="0"]')?.focus();
    }, [active, autoFocus]);
    const move = (to) => {
        moved.current = true;
        setFocusDate(clampDate(to, min, max));
    };
    const onKey = (e) => {
        if (!active)
            return;
        const keys = {
            ArrowLeft: () => addDays(active, -1),
            ArrowRight: () => addDays(active, 1),
            ArrowUp: () => addDays(active, -7),
            ArrowDown: () => addDays(active, 7),
            PageUp: () => addMonths(active, e.shiftKey ? -12 : -1),
            PageDown: () => addMonths(active, e.shiftKey ? 12 : 1),
            Home: () => addDays(active, -((parseISO(active).getDay() - weekStartsOn + 7) % 7)),
            End: () => addDays(active, 6 - ((parseISO(active).getDay() - weekStartsOn + 7) % 7)),
        };
        const go = keys[arrowKey(e)];
        if (go) {
            e.preventDefault();
            move(go());
        }
        else if (e.key === "Escape" && onEscape) {
            e.preventDefault();
            e.stopPropagation();
            onEscape();
        }
    };
    const names = useMemo(() => weekdayNames(locale, weekStartsOn), [locale, weekStartsOn]);
    const days = month ? monthGrid(month, weekStartsOn) : [];
    const title = month ? formatDate(`${month}-01`, locale, { month: "long", year: "numeric" }) : "";
    const fullDate = (d) => formatDate(d, locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    return (_jsxs("div", { className: cx("nv-calendar", className), children: [_jsxs("div", { className: "nv-calendar__head", children: [_jsx("button", { type: "button", className: "nv-calendar__nav", "aria-label": tr("Previous month"), onClick: () => active && setFocusDate(addMonths(active, -1)), children: _jsx(Icon, { name: "chevron-left" }) }), _jsx("div", { id: headingId, className: "nv-calendar__title", "aria-live": "polite", children: title }), _jsx("button", { type: "button", className: "nv-calendar__nav", "aria-label": tr("Next month"), onClick: () => active && setFocusDate(addMonths(active, 1)), children: _jsx(Icon, { name: "chevron-right" }) })] }), _jsxs("table", { ref: grid, role: "grid", "aria-labelledby": headingId, className: "nv-calendar__grid", onKeyDown: onKey, children: [_jsx("thead", { children: _jsx("tr", { children: names.map((n) => (_jsx("th", { scope: "col", abbr: n.long, children: n.short.slice(0, 2) }, n.long))) }) }), _jsx("tbody", { children: Array.from({ length: days.length / 7 }, (_, w) => (_jsx("tr", { children: days.slice(w * 7, w * 7 + 7).map((d) => {
                                const outside = monthOf(d) !== month;
                                const off = blocked(d);
                                const isSel = d === selected;
                                return (_jsx("td", { role: "gridcell", "aria-selected": isSel, children: _jsx("button", { type: "button", tabIndex: d === active ? 0 : -1, className: "nv-calendar__day", "data-outside": outside ? "" : undefined, "data-today": d === today ? "" : undefined, "aria-current": d === today ? "date" : undefined, "aria-disabled": off || undefined, "aria-label": fullDate(d), onClick: () => {
                                            if (off)
                                                return;
                                            setFocusDate(d);
                                            setSelected(d);
                                        }, children: Number(d.slice(8)) }) }, d));
                            }) }, w))) })] })] }));
}
/* ---------- Shared field shell ---------- */
function FieldShell({ invalid, disabled, className, children }) {
    return (_jsx("div", { className: cx("nv-picker", className), "data-invalid": invalid ? "" : undefined, "data-disabled": disabled ? "" : undefined, children: children }));
}
/** A date field. People can type a date in their own format or pick one from a calendar.
 *  Its value is an ISO date like "2026-12-15", whatever the display format. */
export function DatePicker({ id, name, value, defaultValue = null, onChange, min, max, isDisabled, weekStartsOn, locale, placeholder, disabled, required, invalid, className, ...aria }) {
    const tr = useLabels();
    invalid = invalid || aria["aria-invalid"] === true || aria["aria-invalid"] === "true";
    const [date, setDate] = useControllable(value, defaultValue, onChange);
    const [open, setOpen] = useState(false);
    const [draft, setDraft] = useState(null);
    const [badText, setBadText] = useState(false);
    const input = useRef(null);
    const shell = useRef(null);
    const popup = useRef(null);
    const popupId = useId();
    const hintId = useId();
    const pos = useFloating(open, shell, popup, { align: "start" });
    useOutsidePress(open, [popup, shell], () => setOpen(false));
    // After the popup is in the top layer, move focus to the selected date (or today).
    useIsoLayoutEffect(() => {
        if (open)
            popup.current?.querySelector('.nv-calendar__day[tabindex="0"]')?.focus();
    }, [open]);
    const commit = (text) => {
        setDraft(null);
        if (!text.trim()) {
            setBadText(false);
            setDate(null);
            return;
        }
        const parsed = parseTypedDate(text, locale);
        const ok = parsed && !((min && parsed < min) || (max && parsed > max) || isDisabled?.(parsed));
        setBadText(!ok);
        if (ok)
            setDate(parsed);
    };
    const close = (focusInput = true) => {
        setOpen(false);
        if (focusInput)
            input.current?.focus();
    };
    const example = formatDate("2026-12-15", locale);
    return (_jsxs(FieldShell, { invalid: invalid || badText, disabled: disabled, className: cx("nv-datepicker", className), children: [_jsxs("div", { ref: shell, className: "nv-picker__field", children: [_jsx("input", { ref: input, id: id, role: "combobox", className: "nv-picker__input", value: draft ?? (date ? formatDate(date, locale) : ""), placeholder: placeholder ?? `e.g. ${example}`, disabled: disabled, required: required, "aria-invalid": invalid || badText || undefined, "aria-describedby": cx(aria["aria-describedby"], badText && hintId) || undefined, "aria-labelledby": aria["aria-labelledby"], "aria-haspopup": "dialog", "aria-expanded": open, "aria-controls": open ? popupId : undefined, autoComplete: "off", onChange: (e) => setDraft(e.target.value), onBlur: (e) => draft !== null && commit(e.target.value), onKeyDown: (e) => {
                            if (e.key === "Enter" && draft !== null) {
                                e.preventDefault();
                                commit(draft);
                            }
                            else if (e.key === "ArrowDown" || (e.key === "ArrowDown" && e.altKey)) {
                                e.preventDefault();
                                setOpen(true);
                            }
                            else if (e.key === "Escape" && open) {
                                e.preventDefault();
                                setOpen(false);
                            }
                        } }), _jsx("button", { type: "button", className: "nv-picker__button", "aria-label": open ? tr("Close calendar") : tr("Choose a date"), disabled: disabled, onClick: () => setOpen((o) => !o), tabIndex: -1, children: _jsx(Icon, { name: "calendar" }) }), name && _jsx("input", { type: "hidden", name: name, value: date ?? "" })] }), badText && (_jsxs("p", { id: hintId, className: "nv-picker__hint", children: [tr("Enter a date like"), " ", example, min || max ? tr(", between {from} and {to}", { from: min ? formatDate(min, locale) : tr("any date"), to: max ? formatDate(max, locale) : tr("any date") }) : "", "."] })), _jsx("div", { ref: popup, id: popupId, popover: "manual", role: "dialog", "aria-label": tr("Choose a date"), className: "nv-picker__popup", style: { top: pos.top, left: pos.left }, children: open && (_jsx(Calendar, { value: date, onChange: (d) => {
                        setDate(d);
                        setBadText(false);
                        setDraft(null);
                        close();
                    }, min: min, max: max, isDisabled: isDisabled, weekStartsOn: weekStartsOn, locale: locale, onEscape: () => close() })) })] }));
}
/** A time field with a list of suggested times. People can also type any time: "9:30", "930pm",
 *  "21:30". Its value is "HH:MM" in 24 hours; the display follows the locale. */
export function TimePicker({ id, name, value, defaultValue = null, onChange, interval = 30, min, max, locale, placeholder, disabled, required, invalid, className, ...aria }) {
    const tr = useLabels();
    invalid = invalid || aria["aria-invalid"] === true || aria["aria-invalid"] === "true";
    const [time, setTime] = useControllable(value, defaultValue, onChange);
    const [open, setOpen] = useState(false);
    const [draft, setDraft] = useState(null);
    const [activeIndex, setActiveIndex] = useState(-1);
    const [badText, setBadText] = useState(false);
    const shell = useRef(null);
    const popup = useRef(null);
    const input = useRef(null);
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
        if (!open || activeIndex < 0)
            return;
        popup.current?.children[activeIndex]?.scrollIntoView?.({ block: "nearest" });
    }, [open, activeIndex]);
    const choose = (s) => {
        setTime(s);
        setDraft(null);
        setBadText(false);
        setOpen(false);
    };
    const commit = (text) => {
        setDraft(null);
        if (!text.trim()) {
            setBadText(false);
            setTime(null);
            return;
        }
        const t = parseTypedTime(text);
        const ok = t && !(min && t < min) && !(max && t > max);
        setBadText(!ok);
        if (ok)
            setTime(t);
    };
    return (_jsxs(FieldShell, { invalid: invalid || badText, disabled: disabled, className: cx("nv-timepicker", className), children: [_jsxs("div", { ref: shell, className: "nv-picker__field", children: [_jsx("input", { ref: input, id: id, role: "combobox", className: "nv-picker__input", value: draft ?? (time ? formatTime(time, locale) : ""), placeholder: placeholder ?? `e.g. ${formatTime("09:30", locale)}`, disabled: disabled, required: required, "aria-invalid": invalid || badText || undefined, "aria-describedby": cx(aria["aria-describedby"], badText && hintId) || undefined, "aria-labelledby": aria["aria-labelledby"], "aria-autocomplete": "list", "aria-expanded": open, "aria-controls": listId, "aria-activedescendant": open && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined, autoComplete: "off", onChange: (e) => {
                            setDraft(e.target.value);
                            setActiveIndex(0);
                            setOpen(true);
                        }, onClick: () => (open ? setOpen(false) : openList()), onBlur: (e) => {
                            if (popup.current?.contains(e.relatedTarget))
                                return;
                            if (draft !== null)
                                commit(e.target.value);
                            setOpen(false);
                        }, onKeyDown: (e) => {
                            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                                e.preventDefault();
                                if (!open)
                                    return openList();
                                const dir = e.key === "ArrowDown" ? 1 : -1;
                                setActiveIndex((i) => Math.min(list.length - 1, Math.max(0, i + dir)));
                            }
                            else if (e.key === "Enter") {
                                if (open && activeIndex >= 0 && list[activeIndex]) {
                                    e.preventDefault();
                                    choose(list[activeIndex]);
                                }
                                else if (draft !== null) {
                                    e.preventDefault();
                                    commit(draft);
                                }
                            }
                            else if (e.key === "Escape") {
                                if (open) {
                                    e.preventDefault();
                                    setOpen(false);
                                }
                                else if (draft !== null)
                                    setDraft(null);
                            }
                        } }), _jsx("span", { className: "nv-picker__button", "aria-hidden": "true", children: _jsx(Icon, { name: "clock" }) }), name && _jsx("input", { type: "hidden", name: name, value: time ?? "" })] }), badText && (_jsxs("p", { id: hintId, className: "nv-picker__hint", children: [tr("Enter a time like"), " ", formatTime("09:30", locale), min || max ? tr(", between {from} and {to}", { from: formatTime(min ?? "00:00", locale), to: formatTime(max ?? "23:59", locale) }) : "", "."] })), _jsx("ul", { ref: popup, id: listId, role: "listbox", "aria-label": tr("Times"), popover: "manual", className: "nv-listbox nv-picker__popup", style: { top: pos.top, left: pos.left }, children: open &&
                    list.map((s, i) => (_jsxs("li", { id: `${listId}-${i}`, role: "option", "aria-selected": s === time, "data-active": i === activeIndex ? "" : undefined, className: "nv-listbox__option", onPointerDown: (e) => e.preventDefault(), onClick: () => {
                            choose(s);
                            input.current?.focus();
                        }, onPointerMove: () => setActiveIndex(i), children: [_jsx("span", { className: "nv-listbox__label", children: formatTime(s, locale) }), s === time && _jsx(Icon, { name: "check" })] }, s))) })] }));
}
/** A date and a time side by side, for one moment like a delivery slot. */
export function DateTimePicker({ id, name, value, defaultValue = null, onChange, min, max, interval, locale, disabled, invalid, label, className }) {
    const tr = useLabels();
    const [v, setV] = useControllable(value, defaultValue, onChange);
    const [date, time] = v ? v.split("T") : [null, null];
    const fallbackId = useId();
    const base = id ?? fallbackId;
    const update = (d, t) => setV(d ? `${d}T${t ?? "00:00"}` : null);
    return (_jsxs("div", { className: cx("nv-datetime", className), role: "group", "aria-label": label, children: [_jsxs("span", { id: `${base}-dl`, className: "nv-sr-only", children: [label, " ", tr("date")] }), _jsxs("span", { id: `${base}-tl`, className: "nv-sr-only", children: [label, " ", tr("time")] }), _jsx(DatePicker, { id: base, value: date, onChange: (d) => update(d, time), min: min, max: max, locale: locale, disabled: disabled, invalid: invalid, "aria-labelledby": `${base}-dl` }), _jsx(TimePicker, { value: time, onChange: (t) => update(date, t), interval: interval, locale: locale, disabled: disabled || !date, invalid: invalid, "aria-labelledby": `${base}-tl` }), name && _jsx("input", { type: "hidden", name: name, value: v ?? "" })] }));
}
