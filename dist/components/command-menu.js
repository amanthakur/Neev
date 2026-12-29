"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { useIsoLayoutEffect } from "../lib/hooks.js";
import { Icon } from "../lib/icons.js";
/** A search box for every action and page in the app, opened with ⌘K or Ctrl+K. People type a few
 *  letters, move with the arrow keys and press Enter. It is the fastest way around for people who
 *  know what they want; menus and buttons stay for everyone else. */
export function CommandMenu({ groups, open, onOpenChange, hotkey = "k", placeholder: placeholderProp, label: labelProp, empty: emptyProp, onSearch, className, }) {
    const tr = useLabels();
    const placeholder = placeholderProp === undefined ? tr("Search for an action or a page") : placeholderProp;
    const label = labelProp === undefined ? tr("Command menu") : labelProp;
    const empty = emptyProp ?? ((q) => (q ? tr("Nothing matches “{q}”", { q }) : tr("Type to search")));
    const dialog = useRef(null);
    const input = useRef(null);
    const list = useRef(null);
    const returnTo = useRef(null);
    const [query, setQuery] = useState("");
    const [active, setActive] = useState(0);
    const id = useId();
    // ⌘K / Ctrl+K anywhere opens it.
    useEffect(() => {
        if (!hotkey)
            return;
        const onKey = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === hotkey) {
                e.preventDefault();
                onOpenChange(!open);
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [hotkey, open, onOpenChange]);
    useIsoLayoutEffect(() => {
        const d = dialog.current;
        if (!d)
            return;
        if (open && !d.open) {
            returnTo.current = document.activeElement;
            d.showModal();
            input.current?.focus();
        }
        else if (!open && d.open) {
            d.close();
        }
    }, [open]);
    const q = query.trim().toLowerCase();
    const shown = useMemo(() => groups
        .map((g) => ({
        ...g,
        items: onSearch || !q ? g.items : g.items.filter((i) => `${i.label} ${i.description ?? ""} ${i.keywords ?? ""}`.toLowerCase().includes(q)),
    }))
        .filter((g) => g.items.length > 0), [groups, q, onSearch]);
    const flat = shown.flatMap((g) => g.items).filter((i) => !i.disabled);
    const current = flat[Math.min(active, flat.length - 1)];
    useIsoLayoutEffect(() => {
        if (!current)
            return;
        document.getElementById(`${id}-${current.id}`)?.scrollIntoView?.({ block: "nearest" });
    }, [current, id]);
    const close = () => onOpenChange(false);
    const run = (item) => {
        close();
        item.onSelect();
    };
    return (_jsx("dialog", { ref: dialog, className: cx("nv-command", className), "aria-label": label, onClose: () => {
            setQuery("");
            setActive(0);
            if (open)
                onOpenChange(false);
            returnTo.current?.focus?.();
        }, onCancel: (e) => {
            e.preventDefault();
            close();
        }, onClick: (e) => e.target === e.currentTarget && close(), children: open && (_jsxs("div", { className: "nv-command__box", children: [_jsxs("div", { className: "nv-command__search", children: [_jsx(Icon, { name: "search" }), _jsx("input", { ref: input, role: "combobox", "aria-expanded": "true", "aria-controls": `${id}-list`, "aria-autocomplete": "list", "aria-activedescendant": current ? `${id}-${current.id}` : undefined, "aria-label": placeholder, placeholder: placeholder, value: query, autoComplete: "off", spellCheck: false, onChange: (e) => {
                                setQuery(e.target.value);
                                setActive(0);
                                onSearch?.(e.target.value);
                            }, onKeyDown: (e) => {
                                if (e.key === "ArrowDown") {
                                    e.preventDefault();
                                    setActive((i) => Math.min(flat.length - 1, i + 1));
                                }
                                else if (e.key === "ArrowUp") {
                                    e.preventDefault();
                                    setActive((i) => Math.max(0, i - 1));
                                }
                                else if (e.key === "Home" && e.ctrlKey) {
                                    setActive(0);
                                }
                                else if (e.key === "Enter" && current) {
                                    e.preventDefault();
                                    run(current);
                                }
                            } }), _jsx("kbd", { className: "nv-command__esc", children: tr("Esc") })] }), _jsxs("div", { ref: list, id: `${id}-list`, role: "listbox", "aria-label": tr("Results"), className: "nv-command__list", children: [shown.length === 0 && (_jsx("p", { className: "nv-command__empty", role: "presentation", children: empty(query) })), shown.map((g, gi) => (_jsxs("div", { role: "group", "aria-labelledby": g.title ? `${id}-g${gi}` : undefined, className: "nv-command__group", children: [g.title && (_jsx("p", { id: `${id}-g${gi}`, className: "nv-command__title", role: "presentation", children: g.title })), g.items.map((item) => (_jsxs("div", { id: `${id}-${item.id}`, role: "option", "aria-selected": current?.id === item.id, "aria-disabled": item.disabled || undefined, className: "nv-command__item", onPointerMove: () => !item.disabled && setActive(flat.indexOf(item)), onClick: () => !item.disabled && run(item), children: [item.icon && _jsx(Icon, { name: item.icon, className: "nv-command__icon" }), _jsxs("span", { className: "nv-command__text", children: [_jsx("span", { className: "nv-command__label", children: item.label }), item.description && _jsx("span", { className: "nv-command__desc", children: item.description })] }), item.shortcut && (_jsx("span", { className: "nv-command__keys", "aria-label": tr("Shortcut {keys}", { keys: item.shortcut.join(" ") }), children: item.shortcut.map((k) => (_jsx("kbd", { children: k }, k))) }))] }, item.id)))] }, g.title ?? gi)))] }), _jsxs("div", { className: "nv-command__foot", "aria-hidden": "true", children: [_jsxs("span", { children: [_jsx("kbd", { children: "\u2191" }), _jsx("kbd", { children: "\u2193" }), " ", tr("to move")] }), _jsxs("span", { children: [_jsx("kbd", { children: "\u21B5" }), " ", tr("to open")] }), _jsxs("span", { children: [_jsx("kbd", { children: tr("Esc") }), " ", tr("to close")] })] })] })) }));
}
