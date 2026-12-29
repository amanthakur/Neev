"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { Icon } from "../lib/icons.js";
/** Where the current page sits in the product, with a link to each level above it. */
export function Breadcrumbs({ items, maxItems = 5, label: labelProp, className }) {
    const tr = useLabels();
    const label = labelProp === undefined ? tr("Breadcrumbs") : labelProp;
    const [expanded, setExpanded] = useState(false);
    const fold = !expanded && items.length > maxItems;
    const shown = fold ? [items[0], "fold", ...items.slice(items.length - (maxItems - 2))] : items;
    return (_jsx("nav", { "aria-label": label, className: cx("nv-breadcrumbs", className), children: _jsx("ol", { children: shown.map((c, i) => {
                const last = i === shown.length - 1;
                if (c === "fold") {
                    return (_jsx("li", { children: _jsx("button", { type: "button", className: "nv-breadcrumbs__fold", "aria-label": tr("Show {count} more levels", { count: items.length - maxItems + 1 }), onClick: () => setExpanded(true), children: "\u2026" }) }, "fold"));
                }
                return (_jsx("li", { children: last ? (_jsx("span", { "aria-current": "page", className: "nv-breadcrumbs__current", children: c.label })) : c.href ? (_jsx("a", { href: c.href, className: "nv-breadcrumbs__link", children: c.label })) : (_jsx("button", { type: "button", className: "nv-breadcrumbs__link", onClick: c.onClick, children: c.label })) }, `${c.label}-${i}`));
            }) }) }));
}
/* ---------- Pagination ---------- */
/** Page numbers to show around the current one, with gaps as "gap". Always 7 slots or fewer. */
export function pageItems(page, total) {
    if (total <= 7)
        return Array.from({ length: total }, (_, i) => i + 1);
    if (page <= 4)
        return [1, 2, 3, 4, 5, "gap", total];
    if (page >= total - 3)
        return [1, "gap", total - 4, total - 3, total - 2, total - 1, total];
    return [1, "gap", page - 1, page, page + 1, "gap", total];
}
/** Moves between pages of a long list. Shows the first and last pages and the ones around the
 *  current page. Use it under lists people browse; for tables, DataTable has its own. */
export function Pagination({ page, total, onChange, getHref, label: labelProp, className }) {
    const tr = useLabels();
    const label = labelProp === undefined ? tr("Pagination") : labelProp;
    const go = (p) => onChange?.(p);
    const control = (p, content, aria, extra) => {
        const props = {
            className: "nv-pagination__item",
            "data-kind": extra.kind,
            "aria-label": aria,
            "aria-current": extra.current ? "page" : undefined,
        };
        if (extra.disabled) {
            return (_jsx("button", { ...props, type: "button", disabled: true, children: content }));
        }
        return getHref ? (_jsx("a", { ...props, href: getHref(p), onClick: onChange ? (e) => (e.preventDefault(), go(p)) : undefined, children: content })) : (_jsx("button", { ...props, type: "button", onClick: () => go(p), children: content }));
    };
    return (_jsx("nav", { "aria-label": label, className: cx("nv-pagination", className), children: _jsxs("ul", { children: [_jsx("li", { children: control(page - 1, _jsx(Icon, { name: "chevron-left" }), tr("Previous page"), { kind: "arrow", disabled: page <= 1 }) }), pageItems(page, total).map((p, i) => (_jsx("li", { children: p === "gap" ? (_jsx("span", { className: "nv-pagination__gap", "aria-hidden": "true", children: "\u2026" })) : (control(p, p, tr("Page {p}", { p }), { kind: "page", current: p === page })) }, p === "gap" ? `gap-${i}` : p))), _jsx("li", { children: control(page + 1, _jsx(Icon, { name: "chevron-right" }), tr("Next page"), { kind: "arrow", disabled: page >= total }) })] }) }));
}
/* ---------- Menu (a static list of actions or links) ---------- */
/** A list of actions or links shown in place, like a settings sidebar or the inside of a popup.
 *  For a menu that opens from a button, use DropdownMenu. */
export function MenuGroup({ className, maxHeight, style, ...props }) {
    return _jsx("div", { className: cx("nv-menu-group", className), style: { maxHeight, ...style }, ...props });
}
/** A titled part of a MenuGroup. */
export function MenuSection({ title, separator, children, className }) {
    return (_jsxs("section", { className: cx("nv-menu-section", className), "data-separator": separator ? "" : undefined, "aria-label": title, children: [title && (_jsx("p", { className: "nv-menu-section__title", "aria-hidden": "true", children: title })), _jsx("ul", { children: children })] }));
}
/** One item in a MenuSection. A link when it has `href`, otherwise a button. */
export function MenuItem({ children, description, icon, after, href, onClick, selected, disabled, className }) {
    const inner = (_jsxs(_Fragment, { children: [icon && _jsx(Icon, { name: icon, className: "nv-menu-item__icon" }), _jsxs("span", { className: "nv-menu-item__text", children: [_jsx("span", { className: "nv-menu-item__label", children: children }), description && _jsx("span", { className: "nv-menu-item__desc", children: description })] }), after && _jsx("span", { className: "nv-menu-item__after", children: after })] }));
    const common = { className: cx("nv-menu-item", className), "data-selected": selected ? "" : undefined };
    return (_jsx("li", { children: href && !disabled ? (_jsx("a", { ...common, href: href, "aria-current": selected ? "page" : undefined, onClick: onClick, children: inner })) : (_jsx("button", { ...common, type: "button", onClick: onClick, disabled: disabled, "aria-pressed": selected === undefined ? undefined : selected, children: inner })) }));
}
