"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useId, useRef, useState } from "react";
import { cx } from "../lib/cx.js";
import { useControllable } from "../lib/hooks.js";
import { Icon } from "../lib/icons.js";
import { Avatar } from "./images.js";
const isGroup = (x) => "items" in x;
function Leading({ leading }) {
    if (!leading)
        return null;
    if (typeof leading === "string" || "svg" in leading)
        return _jsx(Icon, { name: leading, className: "nv-action-list__leading" });
    return _jsx(Avatar, { name: leading.avatar, src: leading.src, size: "sm", decorative: true });
}
function Body({ item }) {
    return (_jsxs(_Fragment, { children: [_jsx(Leading, { leading: item.leading }), _jsxs("span", { className: "nv-action-list__text", children: [_jsx("span", { className: "nv-action-list__label", children: item.label }), item.description && _jsx("span", { className: "nv-action-list__desc", children: item.description })] }), item.trailing && _jsx("span", { className: "nv-action-list__trailing", children: item.trailing })] }));
}
/** A list of things people pick or act on, with icons, descriptions and selection. Use it inside
 *  a Popup, a side panel or a settings page. For a menu behind a button, use DropdownMenu. */
export function ActionList({ items, label, selectionMode = "none", selected, defaultSelected = [], onSelectedChange, descriptionLayout = "block", dividers, className }) {
    const id = useId();
    const [chosen, setChosen] = useControllable(selected, defaultSelected, onSelectedChange);
    const root = useRef(null);
    const flat = items.flatMap((x) => (isGroup(x) ? x.items : [x]));
    const [active, setActive] = useState(null);
    const tabStop = active ?? (flat.find((i) => !i.disabled && chosen.includes(i.id)) ?? flat.find((i) => !i.disabled))?.id;
    const toggle = (item) => {
        if (item.disabled)
            return;
        if (selectionMode === "single")
            setChosen([item.id]);
        else
            setChosen(chosen.includes(item.id) ? chosen.filter((x) => x !== item.id) : [...chosen, item.id]);
        item.onSelect?.();
    };
    const onKeyDown = (e) => {
        const options = [...(root.current?.querySelectorAll('[role="option"]:not([aria-disabled="true"])') ?? [])];
        const at = options.indexOf(document.activeElement);
        const go = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: options.length - 1 };
        if (e.key in go) {
            e.preventDefault();
            options[Math.max(0, Math.min(options.length - 1, go[e.key]))]?.focus();
        }
    };
    const layout = { "data-layout": descriptionLayout, "data-dividers": dividers ? "" : undefined };
    if (selectionMode === "none") {
        const row = (item) => (_jsx("li", { children: item.href && !item.disabled ? (_jsx("a", { className: "nv-action-list__item", href: item.href, "data-danger": item.danger || undefined, onClick: item.onSelect, children: _jsx(Body, { item: item }) })) : (_jsx("button", { type: "button", className: "nv-action-list__item", disabled: item.disabled, "data-danger": item.danger || undefined, onClick: item.onSelect, children: _jsx(Body, { item: item }) })) }, item.id));
        return (_jsx("div", { className: cx("nv-action-list", className), ...layout, children: _jsx("ul", { "aria-label": label, children: items.map((x, g) => isGroup(x) ? (_jsxs("li", { className: "nv-action-list__group", children: [_jsx("h3", { id: `${id}-g${g}`, className: "nv-action-list__title", children: x.title }), _jsx("ul", { "aria-labelledby": `${id}-g${g}`, children: x.items.map(row) })] }, `g${g}`)) : (row(x))) }) }));
    }
    const option = (item) => {
        const on = chosen.includes(item.id);
        return (_jsxs("div", { role: "option", "aria-selected": on, "aria-disabled": item.disabled || undefined, tabIndex: item.id === tabStop ? 0 : -1, onFocus: () => setActive(item.id), className: "nv-action-list__item", "data-danger": item.danger || undefined, onClick: () => toggle(item), onKeyDown: (e) => {
                if (e.key === " " || e.key === "Enter") {
                    e.preventDefault();
                    toggle(item);
                }
            }, children: [_jsx("span", { className: "nv-action-list__mark", "data-mode": selectionMode, "aria-hidden": "true", children: on && _jsx(Icon, { name: "check" }) }), _jsx(Body, { item: item })] }, item.id));
    };
    return (_jsx("div", { ref: root, role: "listbox", "aria-label": label, "aria-multiselectable": selectionMode === "multiple" || undefined, className: cx("nv-action-list", className), onKeyDown: onKeyDown, ...layout, children: items.map((x, g) => isGroup(x) ? (_jsxs("div", { role: "group", "aria-labelledby": `${id}-g${g}`, className: "nv-action-list__group", children: [_jsx("div", { id: `${id}-g${g}`, role: "presentation", className: "nv-action-list__title", children: x.title }), x.items.map(option)] }, `g${g}`)) : (option(x))) }));
}
