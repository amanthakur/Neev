"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useState } from "react";
import { cx } from "../lib/cx.js";
import { Icon } from "../lib/icons.js";
const isGroup = (x) => "title" in x && "items" in x;
const hasCurrent = (item) => !!item.current || !!item.children?.some(hasCurrent);
function Row({ item, depth }) {
    const id = useId();
    const [open, setOpen] = useState(item.defaultOpen ?? hasCurrent(item));
    const inner = (_jsxs(_Fragment, { children: [item.icon && _jsx(Icon, { name: item.icon, className: "nv-nav-list__icon" }), _jsx("span", { className: "nv-nav-list__label", children: item.label }), item.trailing && _jsx("span", { className: "nv-nav-list__trailing", children: item.trailing })] }));
    if (item.children?.length) {
        const childCurrent = item.children.some(hasCurrent);
        return (_jsxs("li", { children: [_jsxs("button", { type: "button", className: "nv-nav-list__item", "aria-expanded": open, "aria-controls": id, "data-depth": depth, "data-has-current": childCurrent && !open ? "" : undefined, onClick: () => setOpen(!open), children: [inner, _jsx(Icon, { name: "chevron-down", className: "nv-nav-list__chevron" })] }), _jsx("ul", { id: id, hidden: !open, children: item.children.map((c, i) => (_jsx(Row, { item: c, depth: depth + 1 }, `${c.label}-${i}`))) })] }));
    }
    return (_jsx("li", { children: item.href ? (_jsx("a", { className: "nv-nav-list__item", href: item.href, "aria-current": item.current ? "page" : undefined, "data-depth": depth, onClick: item.onClick, children: inner })) : (_jsx("button", { type: "button", className: "nv-nav-list__item", "aria-current": item.current ? "page" : undefined, "data-depth": depth, onClick: item.onClick, children: inner })) }));
}
/** Navigation for the side of a page: links, nested sections and group titles. The current page is
 *  marked with aria-current and a bar at the start. Use it in a sidebar or a settings layout. */
export function NavList({ items, label, className }) {
    const id = useId();
    return (_jsx("nav", { "aria-label": label, className: cx("nv-nav-list", className), children: _jsx("ul", { children: items.map((x, g) => isGroup(x) ? (_jsxs("li", { className: "nv-nav-list__group", children: [_jsx("h3", { id: `${id}-${g}`, className: "nv-nav-list__title", children: x.title }), _jsx("ul", { "aria-labelledby": `${id}-${g}`, children: x.items.map((it, i) => (_jsx(Row, { item: it, depth: 0 }, `${it.label}-${i}`))) })] }, `g${g}`)) : (_jsx(Row, { item: x, depth: 0 }, `${x.label}-${g}`))) }) }));
}
