"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { Children, useSyncExternalStore } from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { formatDate, todayISO } from "../lib/dates.js";
import { Icon } from "../lib/icons.js";
/** A compact status, like “In progress” or “Shipped”. One or two words, in sentence case. For
 *  counts use Badge; for categories people add and remove, use Tag. */
export function Lozenge({ tone = "neutral", bold, maxWidth = "12rem", className, style, children, ...props }) {
    return (_jsx("span", { className: cx("nv-lozenge", className), "data-tone": tone, "data-bold": bold ? "" : undefined, style: { maxWidth, ...style }, ...props, children: _jsx("span", { className: "nv-lozenge__text", children: children }) }));
}
/** A label people can add, remove or follow, like a product category or a customer group. */
export function Tag({ children, tone = "neutral", icon, href, onRemove, removeLabel, className }) {
    const text = (_jsxs(_Fragment, { children: [icon && _jsx(Icon, { name: icon }), _jsx("span", { className: "nv-tag__text", children: children })] }));
    return (_jsxs("span", { className: cx("nv-tag", className), "data-tone": tone, "data-removable": onRemove ? "" : undefined, children: [href ? (_jsx("a", { className: "nv-tag__link", href: href, children: text })) : (text), onRemove && (_jsx("button", { type: "button", className: "nv-tag__remove", "aria-label": `Remove ${removeLabel ?? (typeof children === "string" ? children : "tag")}`, onClick: onRemove, children: _jsx(Icon, { name: "close" }) }))] }));
}
/** A row of tags that wraps. Each tag becomes a list item, so screen readers say how many. */
export function TagGroup({ children, label, align = "start", className }) {
    // Flattens lists made with map, so every tag gets an item of its own.
    const items = Children.toArray(children);
    return (_jsx("ul", { className: cx("nv-tag-group", className), "aria-label": label, "data-align": align, children: items.map((c, i) => (_jsx("li", { children: c }, i))) }));
}
/* ---------- DateLabel ---------- */
const noSubscribe = () => () => { };
/** A date as a compact label, like a due date on a task. Due dates change colour as they pass. */
export function DateLabel({ value, due, tone, locale, format = { day: "numeric", month: "short" }, className }) {
    const tr = useLabels();
    const today = useSyncExternalStore(noSubscribe, todayISO, () => null);
    const state = due && today ? (value < today ? "overdue" : value === today ? "today" : undefined) : undefined;
    const t = tone ?? (state === "overdue" ? "danger" : state === "today" ? "warning" : "neutral");
    return (_jsxs("time", { className: cx("nv-date-label", className), dateTime: value, "data-tone": t, children: [_jsx(Icon, { name: "calendar" }), formatDate(value, locale, format), state && _jsxs("span", { className: "nv-sr-only", children: [", ", state === "overdue" ? "overdue" : tr("due today")] })] }));
}
