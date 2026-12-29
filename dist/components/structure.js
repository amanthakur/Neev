"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import {} from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { Icon } from "../lib/icons.js";
/** Buttons joined into one control, for related actions or views: "Day / Week / Month", or
 *  "Bold / Italic / Underline". Put Button elements inside; mark the current one with aria-pressed. */
export function ButtonGroup({ label, size, className, ...props }) {
    return _jsx("div", { role: "group", "aria-label": label, className: cx("nv-button-group", className), "data-size": size, ...props });
}
/** A line between groups of content. With text, it names what follows. Prefer space to lines;
 *  use a divider when space alone doesn't show where one group ends. */
export function Divider({ children, orientation = "horizontal", align = "center", className }) {
    if (orientation === "vertical")
        return _jsx("span", { role: "separator", "aria-orientation": "vertical", className: cx("nv-divider", className), "data-orientation": "vertical" });
    if (!children)
        return _jsx("hr", { className: cx("nv-divider", className) });
    return (_jsx("div", { role: "separator", className: cx("nv-divider nv-divider--text", className), "data-align": align, children: _jsx("span", { children: children }) }));
}
/** The heading of a section inside a page, like "Team members" in settings, with its actions. */
export function SectionHeader({ title, titleId, description, actions, children, headingLevel = 2, divider = true, className }) {
    const H = `h${headingLevel}`;
    return (_jsxs("header", { className: cx("nv-section-header", className), "data-divider": divider ? "" : undefined, children: [_jsxs("div", { className: "nv-section-header__row", children: [_jsxs("div", { className: "nv-section-header__titles", children: [_jsx(H, { id: titleId, className: "nv-section-header__title", children: title }), description && _jsx("p", { className: "nv-section-header__description", children: description })] }), actions && _jsx("div", { className: "nv-section-header__actions", children: actions })] }), children] }));
}
/** Search and filters above a list or table, with the filters in use shown as chips people can
 *  remove one at a time or all at once. */
export function FilterBar({ search, children, applied = [], onRemove, onClearAll, resultLabel, className }) {
    const tr = useLabels();
    return (_jsxs("div", { className: cx("nv-filter-bar", className), children: [_jsxs("div", { className: "nv-filter-bar__row", children: [search && (_jsxs("label", { className: "nv-filter-bar__search", children: [_jsx("span", { className: "nv-sr-only", children: search.label ?? search.placeholder ?? tr("Search") }), _jsx(Icon, { name: "search" }), _jsx("input", { type: "search", className: "nv-filter-bar__input", value: search.value, placeholder: search.placeholder ?? tr("Search"), onChange: (e) => search.onChange(e.target.value) })] })), children && _jsx("div", { className: "nv-filter-bar__controls", children: children }), resultLabel && (_jsx("p", { className: "nv-filter-bar__count", "aria-live": "polite", children: resultLabel }))] }), applied.length > 0 && (_jsxs("div", { className: "nv-filter-bar__applied", children: [_jsx("ul", { "aria-label": tr("Filters in use"), children: applied.map((f) => (_jsxs("li", { className: "nv-filter-bar__chip", children: [_jsx("span", { children: f.label }), onRemove && (_jsx("button", { type: "button", "aria-label": tr("Remove filter {label}", { label: typeof f.label === "string" ? f.label : f.id }), onClick: () => onRemove(f.id), children: _jsx(Icon, { name: "close" }) }))] }, f.id))) }), onClearAll && (_jsx("button", { type: "button", className: "nv-filter-bar__clear", onClick: onClearAll, children: tr("Clear all") }))] }))] }));
}
