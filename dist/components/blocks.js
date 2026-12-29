"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useId, useRef, useState } from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { arrowKey, useControllable, useIsoLayoutEffect } from "../lib/hooks.js";
import { Icon } from "../lib/icons.js";
import { ActionList } from "./action-list.js";
import { Button } from "./button.js";
import { Dialog, DialogContent } from "./dialog.js";
import { Popup } from "./overlays.js";
import { Spinner } from "./progress.js";
/** Settings in a dialog: sections down the side, the chosen one beside them. On a phone the list
 *  and the section take turns, with a back button. Each section saves on its own. */
export function SettingsModal({ open, onOpenChange, sections, title: titleProp, section, defaultSection, onSectionChange, className }) {
    const tr = useLabels();
    const title = titleProp === undefined ? tr("Settings") : titleProp;
    const id = useId();
    const [current, setCurrent] = useControllable(section, defaultSection ?? sections[0]?.id ?? "", onSectionChange);
    const [showList, setShowList] = useState(true);
    const tabs = useRef(null);
    const active = sections.find((s) => s.id === current) ?? sections[0];
    const onKeyDown = (e) => {
        const i = sections.findIndex((s) => s.id === current);
        const go = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: sections.length - 1 };
        if (!(e.key in go))
            return;
        e.preventDefault();
        const next = sections[(go[e.key] + sections.length) % sections.length];
        setCurrent(next.id);
        tabs.current?.querySelector(`[data-id="${CSS.escape(next.id)}"]`)?.focus();
    };
    return (_jsx(Dialog, { open: open, onOpenChange: onOpenChange, children: _jsx(DialogContent, { title: title, size: "xl", className: cx("nv-settings-modal", className), "data-view": showList ? "list" : "section", children: _jsxs("div", { className: "nv-settings-modal__body", children: [_jsx("div", { ref: tabs, role: "tablist", "aria-orientation": "vertical", "aria-label": title, className: "nv-settings-modal__nav", onKeyDown: onKeyDown, children: sections.map((s) => (_jsxs("button", { type: "button", role: "tab", "data-id": s.id, id: `${id}-tab-${s.id}`, "aria-selected": s.id === active?.id, "aria-controls": `${id}-panel`, tabIndex: s.id === active?.id ? 0 : -1, className: "nv-settings-modal__tab", onClick: () => {
                                setCurrent(s.id);
                                setShowList(false);
                            }, children: [s.icon && _jsx(Icon, { name: s.icon }), _jsx("span", { children: s.label }), _jsx(Icon, { name: "chevron-right", className: "nv-settings-modal__more" })] }, s.id))) }), active && (_jsxs("div", { role: "tabpanel", id: `${id}-panel`, "aria-labelledby": `${id}-tab-${active.id}`, className: "nv-settings-modal__panel", tabIndex: 0, children: [_jsxs("div", { className: "nv-settings-modal__head", children: [_jsx(Button, { variant: "ghost", size: "icon-sm", icon: "chevron-left", "aria-label": tr("Back to {title}", { title: title.toLowerCase() }), className: "nv-settings-modal__back", onClick: () => setShowList(true) }), _jsx("h3", { children: active.label })] }), active.content] }))] }) }) }));
}
const pad = (n) => String(n).padStart(2, "0");
const isoDay = (d) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const today = () => {
    const d = new Date();
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
/** A month of events: a grid on wide screens and dots on phones, with the chosen day's events
 *  listed below. Arrow keys move between days. */
export function EventCalendar({ events, month, defaultMonth, onMonthChange, selected, defaultSelected, onSelect, onEventClick, weekStartsOn = 1, locale, maxPerDay = 2, className }) {
    const tr = useLabels();
    const id = useId();
    const [shown, setShown] = useControllable(month, defaultMonth ?? today().slice(0, 7), onMonthChange);
    const [day, setDay] = useControllable(selected, defaultSelected ?? today(), onSelect);
    const grid = useRef(null);
    const moved = useRef(false);
    const [y, m] = shown.split("-").map(Number);
    const first = new Date(Date.UTC(y, m - 1, 1));
    const lead = (first.getUTCDay() - weekStartsOn + 7) % 7;
    const start = new Date(Date.UTC(y, m - 1, 1 - lead));
    const days = Array.from({ length: 42 }, (_, i) => new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate() + i)));
    const weeks = Array.from({ length: 6 }, (_, w) => days.slice(w * 7, w * 7 + 7)).filter((w, i) => i < 5 || w.some((d) => d.getUTCMonth() === m - 1));
    const byDay = new Map();
    for (const e of [...events].sort((a, b) => a.start.localeCompare(b.start))) {
        const k = e.start.slice(0, 10);
        byDay.set(k, [...(byDay.get(k) ?? []), e]);
    }
    const title = first.toLocaleDateString(locale, { month: "long", year: "numeric", timeZone: "UTC" });
    const long = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
    const time = (e) => (e.start.length > 10 ? new Date(e.start).toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" }) : tr("All day"));
    const shift = (by) => {
        const d = new Date(Date.UTC(y, m - 1 + by, 1));
        setShown(`${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`);
    };
    const pick = (iso) => {
        setDay(iso);
        if (iso.slice(0, 7) !== shown)
            setShown(iso.slice(0, 7));
    };
    useIsoLayoutEffect(() => {
        if (!moved.current)
            return;
        moved.current = false;
        grid.current?.querySelector(`[data-day="${day}"]`)?.focus();
    }, [day, shown]);
    const onKeyDown = (e) => {
        const steps = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
        const key = arrowKey(e);
        if (!(key in steps) || !e.target.dataset.day)
            return;
        e.preventDefault();
        const d = new Date(`${day}T00:00:00Z`);
        d.setUTCDate(d.getUTCDate() + steps[key]);
        moved.current = true;
        pick(isoDay(d));
    };
    const list = byDay.get(day) ?? [];
    const weekdays = days.slice(0, 7).map((d) => [d.toLocaleDateString(locale, { weekday: "short", timeZone: "UTC" }), d.toLocaleDateString(locale, { weekday: "long", timeZone: "UTC" })]);
    return (_jsxs("section", { className: cx("nv-event-cal", className), "aria-labelledby": `${id}-title`, children: [_jsxs("header", { className: "nv-event-cal__head", children: [_jsx("h3", { id: `${id}-title`, "aria-live": "polite", children: title }), _jsxs("div", { className: "nv-event-cal__nav", children: [_jsx(Button, { size: "sm", onClick: () => pick(today()), children: tr("Today") }), _jsx(Button, { size: "icon-sm", variant: "ghost", icon: "chevron-left", "aria-label": tr("Previous month"), onClick: () => shift(-1) }), _jsx(Button, { size: "icon-sm", variant: "ghost", icon: "chevron-right", "aria-label": tr("Next month"), onClick: () => shift(1) })] })] }), _jsxs("table", { ref: grid, className: "nv-event-cal__grid", "aria-labelledby": `${id}-title`, onKeyDown: onKeyDown, children: [_jsx("thead", { children: _jsx("tr", { children: weekdays.map(([short, full]) => (_jsx("th", { scope: "col", abbr: full, children: short }, full))) }) }), _jsx("tbody", { children: weeks.map((w, wi) => (_jsx("tr", { children: w.map((d) => {
                                const iso = isoDay(d);
                                const evs = byDay.get(iso) ?? [];
                                const extra = evs.length - maxPerDay;
                                return (_jsxs("td", { "data-out": d.getUTCMonth() !== m - 1 || undefined, "data-today": iso === today() || undefined, "data-selected": iso === day || undefined, children: [_jsx("button", { type: "button", className: "nv-event-cal__day", "data-day": iso, tabIndex: iso === day ? 0 : -1, "aria-label": evs.length === 0 ? long(iso) : evs.length === 1 ? tr("{date}, 1 event", { date: long(iso) }) : tr("{date}, {count} events", { date: long(iso), count: evs.length }), "aria-pressed": iso === day, onClick: () => pick(iso), children: d.getUTCDate() }), evs.length > 0 && (_jsxs("ul", { className: "nv-event-cal__events", "aria-hidden": "true", children: [evs.slice(0, maxPerDay).map((e) => (_jsx("li", { "data-tone": e.tone ?? "accent", children: e.title }, e.id))), extra > 0 && _jsxs("li", { className: "nv-event-cal__more", children: ["+", extra, " ", tr("more")] })] })), evs.length > 0 && _jsx("span", { className: "nv-event-cal__dots", "aria-hidden": "true", "data-count": Math.min(3, evs.length) })] }, iso));
                            }) }, wi))) })] }), _jsxs("div", { className: "nv-event-cal__agenda", children: [_jsx("h4", { children: long(day) }), list.length ? (_jsx("ul", { children: list.map((e) => (_jsxs("li", { "data-tone": e.tone ?? "accent", children: [_jsx("span", { className: "nv-event-cal__time", children: time(e) }), onEventClick ? (_jsx("button", { type: "button", onClick: () => onEventClick(e), children: e.title })) : (_jsx("span", { children: e.title }))] }, e.id))) })) : (_jsx("p", { className: "nv-event-cal__empty", children: tr("Nothing planned.") }))] })] }));
}
/** A table people edit in place, like a small spreadsheet. Arrow keys move between cells; Enter
 *  or typing starts an edit, Enter saves and moves down, Tab saves and moves right, Escape cancels. */
export function DataGrid({ columns, rows, onRowsChange, label, className }) {
    const errorId = useId();
    const [at, setAt] = useState([0, 0]);
    const [editing, setEditing] = useState(null);
    const [error, setError] = useState(null);
    const table = useRef(null);
    const focusNext = useRef(false);
    useIsoLayoutEffect(() => {
        if (!focusNext.current || editing !== null)
            return;
        focusNext.current = false;
        table.current?.querySelector(`[data-cell="${at[0]}-${at[1]}"]`)?.focus();
    }, [at, editing]);
    const move = (r, c) => {
        focusNext.current = true;
        setAt([Math.max(0, Math.min(rows.length - 1, r)), Math.max(0, Math.min(columns.length - 1, c))]);
    };
    const begin = (seed) => {
        const col = columns[at[1]];
        if (!col.editable)
            return;
        setError(null);
        setEditing(seed ?? String(rows[at[0]][col.key] ?? ""));
    };
    const commit = (then) => {
        const col = columns[at[1]];
        const msg = col.validate?.(editing ?? "");
        if (msg) {
            setError(msg);
            return;
        }
        const value = col.type === "number" ? Number(editing) : editing;
        onRowsChange(rows.map((row, i) => (i === at[0] ? { ...row, [col.key]: value } : row)));
        setEditing(null);
        move(...then);
    };
    const onCellKey = (e) => {
        if (editing !== null)
            return;
        const [r, c] = at;
        const go = { ArrowDown: [r + 1, c], ArrowUp: [r - 1, c], ArrowLeft: [r, c - 1], ArrowRight: [r, c + 1], Home: [r, 0], End: [r, columns.length - 1] };
        const key = arrowKey(e);
        if (key in go) {
            e.preventDefault();
            move(...go[key]);
        }
        else if (e.key === "Enter" || e.key === "F2") {
            e.preventDefault();
            begin();
        }
        else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && columns[c].type !== "select") {
            e.preventDefault();
            begin(e.key);
        }
    };
    const onEditKey = (e) => {
        const [r, c] = at;
        if (e.key === "Enter") {
            e.preventDefault();
            commit([r + 1 < rows.length ? r + 1 : r, c]);
        }
        else if (e.key === "Tab") {
            e.preventDefault();
            commit([r, e.shiftKey ? c - 1 : c + 1]);
        }
        else if (e.key === "Escape") {
            e.preventDefault();
            setEditing(null);
            setError(null);
            focusNext.current = true;
            setAt([r, c]);
        }
    };
    return (_jsxs("div", { className: cx("nv-data-grid", className), children: [_jsxs("table", { ref: table, role: "grid", "aria-label": label, "aria-rowcount": rows.length + 1, "aria-colcount": columns.length, children: [_jsx("thead", { children: _jsx("tr", { children: columns.map((col) => (_jsx("th", { scope: "col", style: { width: col.width }, "data-align": col.align, children: col.label }, col.key))) }) }), _jsx("tbody", { children: rows.map((row, r) => (_jsx("tr", { children: columns.map((col, c) => {
                                const on = at[0] === r && at[1] === c;
                                const value = row[col.key];
                                const text = col.format ? col.format(value) : String(value ?? "");
                                return (_jsx("td", { role: "gridcell", "data-cell": `${r}-${c}`, "data-align": col.align, "data-active": on || undefined, "data-readonly": !col.editable || undefined, "aria-readonly": !col.editable || undefined, tabIndex: on && editing === null ? 0 : -1, onClick: () => {
                                        if (editing !== null && !on)
                                            commit([r, c]);
                                        else
                                            setAt([r, c]);
                                    }, onDoubleClick: () => {
                                        setAt([r, c]);
                                        if (col.editable) {
                                            setError(null);
                                            setEditing(String(value ?? ""));
                                        }
                                    }, onKeyDown: onCellKey, children: on && editing !== null ? (col.type === "select" ? (_jsx("select", { autoFocus: true, className: "nv-data-grid__edit", "aria-label": col.label, value: editing, onChange: (e) => setEditing(e.target.value), onKeyDown: onEditKey, onBlur: () => commit([r, c]), children: col.options?.map((o) => (_jsx("option", { children: o }, o))) })) : (_jsx("input", { autoFocus: true, className: "nv-data-grid__edit", "aria-label": col.label, "aria-invalid": !!error || undefined, "aria-describedby": error ? errorId : undefined, inputMode: col.type === "number" ? "decimal" : undefined, value: editing, onChange: (e) => {
                                            setEditing(e.target.value);
                                            setError(null);
                                        }, onKeyDown: onEditKey, onBlur: () => !error && commit([r, c]) }))) : (text) }, col.key));
                            }) }, row.id))) })] }), _jsx("p", { className: "nv-data-grid__status", role: "status", id: errorId, children: error })] }));
}
/** “Continue with Google”, full width, with the provider's mark. Use the mark and colours the
 *  provider's brand rules give you; Neev only draws the button. */
export function SocialButton({ provider, icon, action: actionProp, onClick, href, loading, disabled, className }) {
    const tr = useLabels();
    const action = actionProp === undefined ? tr("Continue with") : actionProp;
    const inner = (_jsxs(_Fragment, { children: [(icon || loading) && (_jsx("span", { className: "nv-social-button__mark", "aria-hidden": "true", children: loading ? _jsx(Spinner, { size: "sm", label: tr("Signing in with {provider}", { provider }) }) : icon })), _jsx("span", { children: `${action} ${provider}` })] }));
    const press = (e) => (loading ? e.preventDefault() : onClick?.());
    return href && !disabled ? (_jsx("a", { className: cx("nv-social-button", className), href: href, onClick: press, "aria-disabled": loading || undefined, "aria-busy": loading || undefined, children: inner })) : (_jsx("button", { type: "button", className: cx("nv-social-button", className), onClick: press, disabled: disabled, "aria-disabled": loading || undefined, "aria-busy": loading || undefined, children: inner }));
}
/** A panel that sits on top of a ChatComposer, joined to it: files in context, a plan to approve,
 *  a reply being quoted. Put it right before the composer. */
export function ComposerPanel({ title, icon, children, actions, onClose, className }) {
    const tr = useLabels();
    const id = useId();
    return (_jsxs("section", { className: cx("nv-composer-panel", className), "aria-labelledby": id, children: [_jsxs("header", { className: "nv-composer-panel__head", children: [icon && _jsx(Icon, { name: icon }), _jsx("h3", { id: id, children: title }), actions, onClose && _jsx(Button, { variant: "ghost", size: "icon-xs", icon: "close", "aria-label": tr("Close panel"), onClick: onClose })] }), _jsx("div", { className: "nv-composer-panel__body", children: children })] }));
}
/** Picks the model for the next message. Each option says what it's good at, so people choose by
 *  the task, not by the name. */
export function ModelPicker({ models, value, onChange, label: labelProp, className }) {
    const tr = useLabels();
    const label = labelProp === undefined ? tr("Model") : labelProp;
    const current = models.find((m) => m.id === value);
    return (_jsx(Popup, { label: label, className: cx("nv-model-picker", className), trigger: (p) => (_jsx(Button, { ...p, variant: "ghost", size: "sm", iconEnd: "chevron-down", "aria-label": `${label}: ${current?.label ?? "none"}`, children: current?.label ?? label })), children: (close) => (_jsx(ActionList, { label: label, selectionMode: "single", selected: [value], onSelectedChange: (ids) => {
                if (ids[0])
                    onChange(ids[0]);
                close();
            }, items: models.map((m) => ({ id: m.id, label: m.label, description: m.description, disabled: m.disabled, trailing: m.badge ? _jsx("span", { className: "nv-model-picker__badge", children: m.badge }) : undefined })) })) }));
}
/** A tool people switch on for the next message, like Web search or Think longer. Goes in
 *  ChatComposer's tools slot. */
export function ComposerTool({ label, icon, pressed, onPressedChange, disabled, className }) {
    return (_jsxs("button", { type: "button", className: cx("nv-composer-tool", className), "aria-pressed": pressed, disabled: disabled, onClick: () => onPressedChange(!pressed), children: [_jsx(Icon, { name: icon }), _jsx("span", { children: label })] }));
}
