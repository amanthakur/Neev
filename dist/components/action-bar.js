"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Fragment, useRef, useState } from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { arrowKey, useIsoLayoutEffect } from "../lib/hooks.js";
import {} from "../lib/icons.js";
import { Button } from "./button.js";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "./dropdown-menu.js";
import { Tooltip } from "./tooltip.js";
const isDivider = (x) => "divider" in x;
/** A row of icon buttons that moves what doesn't fit into a More menu. For editors, tables and
 *  panels where the space changes. Arrow keys move between buttons; Tab leaves the bar. */
export function ActionBar({ items, label, size, className }) {
    const tr = useLabels();
    const bar = useRef(null);
    const sizes = useRef(null);
    const measured = useRef("");
    const [shown, setShown] = useState(items.length);
    const [active, setActive] = useState(0);
    const signature = items.map((x) => x.id).join("|");
    useIsoLayoutEffect(() => {
        const el = bar.current;
        if (!el)
            return;
        const outer = (node) => {
            const cs = getComputedStyle(node);
            return node.getBoundingClientRect().width + parseFloat(cs.marginLeft) + parseFloat(cs.marginRight);
        };
        const fit = () => {
            if (measured.current !== signature) {
                const kids = [...el.querySelectorAll(":scope > [data-index]")];
                // Measure with everything in place; show it all first if some items are in the menu.
                if (kids.length !== items.length)
                    return setShown(items.length);
                sizes.current = { widths: kids.map(outer), button: outer(kids.find((k) => !k.classList.contains("nv-action-bar__divider")) ?? kids[0]), gap: parseFloat(getComputedStyle(el).columnGap) || 0 };
                measured.current = signature;
            }
            if (!sizes.current)
                return;
            const { widths, button, gap } = sizes.current;
            const width = el.clientWidth;
            const total = widths.reduce((a, b) => a + b + gap, -gap);
            if (total <= width)
                return setShown(items.length);
            let room = width - button; // space for the More button
            let count = 0;
            while (count < items.length && room - (widths[count] + gap) >= 0)
                room -= widths[count++] + gap;
            while (count > 0 && isDivider(items[count - 1]))
                count--;
            setShown(count);
        };
        fit();
        const ro = new ResizeObserver(fit);
        ro.observe(el);
        return () => ro.disconnect();
    }, [signature, shown]);
    const visible = items.slice(0, shown);
    const hidden = items.slice(shown).filter((x, i, all) => !(isDivider(x) && (i === 0 || i === all.length - 1)));
    const actions = visible.filter((x) => !isDivider(x)).length + (hidden.length ? 1 : 0);
    const stop = Math.min(active, Math.max(0, actions - 1));
    const onKeyDown = (e) => {
        const buttons = [...(bar.current?.querySelectorAll(":scope > .nv-action-bar__item > .nv-button, :scope > .nv-action-bar__item > span > .nv-button") ?? [])];
        const at = buttons.indexOf(document.activeElement);
        if (at < 0)
            return;
        const go = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: buttons.length - 1 };
        const key = arrowKey(e);
        if (key in go) {
            e.preventDefault();
            const next = (go[key] + buttons.length) % buttons.length;
            setActive(next);
            buttons[next].focus();
        }
    };
    const order = visible.map((_, i) => visible.slice(0, i).filter((y) => !isDivider(y)).length);
    return (_jsxs("div", { ref: bar, role: "toolbar", "aria-label": label, className: cx("nv-action-bar", className), "data-size": size, onKeyDown: onKeyDown, children: [visible.map((x, i) => {
                if (isDivider(x))
                    return _jsx("span", { "data-index": i, className: "nv-action-bar__divider", "aria-hidden": "true" }, x.id);
                const index = order[i];
                return (_jsx("span", { "data-index": i, className: "nv-action-bar__item", children: _jsx(Tooltip, { content: x.label, describes: false, children: _jsx(Button, { variant: "ghost", size: size === "sm" ? "icon-sm" : size === "lg" ? "icon-lg" : "icon", icon: x.icon, "aria-label": x.label, "aria-pressed": x.pressed, disabled: x.disabled, tabIndex: index === stop ? 0 : -1, onFocus: () => setActive(index), onClick: x.onSelect }) }) }, x.id));
            }), hidden.length > 0 && (_jsx("span", { className: "nv-action-bar__item", children: _jsxs(DropdownMenu, { children: [_jsx(DropdownMenuTrigger, { variant: "ghost", size: size === "sm" ? "icon-sm" : size === "lg" ? "icon-lg" : "icon", icon: "more", "aria-label": tr("More {label}", { label: label.toLowerCase() }), tabIndex: actions - 1 === stop ? 0 : -1, onFocus: () => setActive(actions - 1) }), _jsx(DropdownMenuContent, { align: "end", label: tr("More {label}", { label: label.toLowerCase() }), children: hidden.map((x) => isDivider(x) ? (_jsx(DropdownMenuSeparator, {}, x.id)) : (_jsx(Fragment, { children: _jsxs(DropdownMenuItem, { icon: x.icon, disabled: x.disabled, onSelect: x.onSelect, children: [x.label, x.pressed !== undefined && _jsx("span", { className: "nv-sr-only", children: x.pressed ? tr(", on") : tr(", off") })] }) }, x.id))) })] }) }))] }));
}
