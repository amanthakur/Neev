"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useId, useRef, useState } from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { useControllable, useIsoLayoutEffect, useOutsidePress } from "../lib/hooks.js";
import { Icon } from "../lib/icons.js";
/** Boxes for a one-time code from a text or email. Typing moves to the next box, Backspace goes
 *  back, and pasting the whole code fills every box. Phones offer the code from the message. */
export function CodeInput({ length = 6, value, defaultValue = "", onChange, onComplete, type = "number", label, invalid, disabled, autoFocus, className }) {
    const tr = useLabels();
    const [code, setCode] = useControllable(value, defaultValue, onChange);
    const boxes = useRef([]);
    const groupId = useId();
    const allowed = type === "number" ? /[0-9]/ : /[0-9a-z]/i;
    const clean = (s) => s.split("").filter((c) => allowed.test(c)).join("").slice(0, length);
    const focusBox = (i) => boxes.current[Math.max(0, Math.min(length - 1, i))]?.focus();
    const write = (next, focusAt) => {
        const v = next.slice(0, length);
        setCode(v);
        if (focusAt !== undefined)
            focusBox(focusAt);
        if (v.length === length && !v.includes(" "))
            onComplete?.(v);
    };
    return (_jsxs("div", { role: "group", "aria-labelledby": groupId, className: cx("nv-code-input", className), "data-invalid": invalid ? "" : undefined, children: [_jsx("span", { id: groupId, className: "nv-sr-only", children: label }), Array.from({ length }, (_, i) => (_jsx("input", { ref: (el) => {
                    boxes.current[i] = el;
                }, className: "nv-code-input__box", value: code[i]?.trim() ?? "", inputMode: type === "number" ? "numeric" : "text", autoComplete: i === 0 ? "one-time-code" : "off", autoFocus: autoFocus && i === 0, maxLength: length, disabled: disabled, "aria-label": tr("{label}, character {position} of {count}", { label, position: i + 1, count: length }), "aria-invalid": invalid || undefined, onFocus: (e) => e.target.select(), onChange: (e) => {
                    const typed = clean(e.target.value);
                    if (!typed)
                        return;
                    if (typed.length > 1) {
                        // Pasted or autofilled: spread it from this box on.
                        const chars = code.padEnd(length, " ").split("");
                        typed.split("").forEach((c, j) => i + j < length && (chars[i + j] = c));
                        write(chars.join("").trimEnd(), Math.min(length - 1, i + typed.length));
                        return;
                    }
                    const chars = code.padEnd(length, " ").split("");
                    chars[i] = typed;
                    write(chars.join("").trimEnd(), i + 1);
                }, onKeyDown: (e) => {
                    if (e.key === "Backspace") {
                        e.preventDefault();
                        const chars = code.padEnd(length, " ").split("");
                        if (chars[i] && chars[i] !== " ") {
                            chars[i] = " ";
                            write(chars.join("").trimEnd());
                        }
                        else if (i > 0) {
                            chars[i - 1] = " ";
                            write(chars.join("").trimEnd(), i - 1);
                        }
                    }
                    else if (e.key === "ArrowLeft") {
                        e.preventDefault();
                        focusBox(i - 1);
                    }
                    else if (e.key === "ArrowRight") {
                        e.preventDefault();
                        focusBox(i + 1);
                    }
                } }, i)))] }));
}
/** Stars for a score out of five: shown read-only for reviews, or as a choice when people rate
 *  something. As a choice it is a radio group, so arrow keys move between stars. */
export function Rating({ value, defaultValue = 0, onChange, max = 5, readOnly, label, size = "md", className }) {
    const tr = useLabels();
    const [v, setV] = useControllable(value, defaultValue, onChange);
    const [hover, setHover] = useState(null);
    const name = useId();
    if (readOnly) {
        return (_jsx("span", { className: cx("nv-rating", className), "data-size": size, role: "img", "aria-label": tr("{label}: {stars} out of {max}", { label, stars: v, max }), children: Array.from({ length: max }, (_, i) => {
                const fill = Math.max(0, Math.min(1, v - i));
                return (_jsxs("span", { className: "nv-rating__star", style: { ["--fill"]: `${fill * 100}%` }, "aria-hidden": "true", children: [_jsx(Icon, { name: "star" }), _jsx(Icon, { name: "star", className: "nv-rating__on" })] }, i));
            }) }));
    }
    const shown = hover ?? v;
    return (_jsx("div", { role: "radiogroup", "aria-label": label, className: cx("nv-rating", className), "data-size": size, onPointerLeave: () => setHover(null), children: Array.from({ length: max }, (_, i) => (_jsxs("label", { className: "nv-rating__star nv-rating__choice", style: { ["--fill"]: i < shown ? "100%" : "0%" }, onPointerEnter: () => setHover(i + 1), children: [_jsx("input", { type: "radio", name: name, value: i + 1, checked: v === i + 1, onChange: () => setV(i + 1), className: "nv-sr-only", "aria-label": `${i + 1} ${i === 0 ? "star" : "stars"}` }), _jsx(Icon, { name: "star" }), _jsx(Icon, { name: "star", className: "nv-rating__on" })] }, i))) }));
}
/** A menu that opens where people right-click, or with Shift+F10 or the Menu key. Use it as a
 *  shortcut for actions that are also available elsewhere; people don't expect it on the web. */
export function ContextMenu({ items, children, label, className }) {
    const [pos, setPos] = useState(null);
    const area = useRef(null);
    const menu = useRef(null);
    const opener = useRef(null);
    const menuId = useId();
    const open = pos !== null;
    useOutsidePress(open, [menu], () => setPos(null));
    // Show in the top layer, keep it on screen, and focus the first item.
    useIsoLayoutEffect(() => {
        const m = menu.current;
        if (!m)
            return;
        if (open) {
            if (!m.matches(":popover-open"))
                m.showPopover?.();
            const r = m.getBoundingClientRect();
            m.style.left = `${Math.min(pos.x, window.innerWidth - r.width - 8)}px`;
            m.style.top = `${Math.min(pos.y, window.innerHeight - r.height - 8)}px`;
            m.querySelector('[role="menuitem"]:not([aria-disabled="true"])')?.focus();
        }
        else if (m.matches?.(":popover-open")) {
            m.hidePopover?.();
        }
    }, [open, pos]);
    const close = () => {
        setPos(null);
        opener.current?.focus();
    };
    const itemsEls = () => Array.from(menu.current?.querySelectorAll('[role="menuitem"]:not([aria-disabled="true"])') ?? []);
    return (_jsxs(_Fragment, { children: [_jsx("div", { ref: area, className: cx("nv-context-area", className), "aria-haspopup": "menu", onContextMenu: (e) => {
                    e.preventDefault();
                    opener.current = document.activeElement ?? area.current;
                    setPos({ x: e.clientX, y: e.clientY });
                }, onKeyDown: (e) => {
                    if ((e.shiftKey && e.key === "F10") || e.key === "ContextMenu") {
                        e.preventDefault();
                        opener.current = document.activeElement;
                        const r = e.target.getBoundingClientRect();
                        setPos({ x: r.left + 8, y: r.bottom + 4 });
                    }
                }, children: children }), _jsx("div", { ref: menu, id: menuId, role: "menu", "aria-label": label, popover: "manual", className: "nv-menu nv-context-menu", onKeyDown: (e) => {
                    const els = itemsEls();
                    const at = els.indexOf(document.activeElement);
                    if (e.key === "ArrowDown") {
                        e.preventDefault();
                        els[(at + 1) % els.length]?.focus();
                    }
                    else if (e.key === "ArrowUp") {
                        e.preventDefault();
                        els[(at - 1 + els.length) % els.length]?.focus();
                    }
                    else if (e.key === "Home") {
                        e.preventDefault();
                        els[0]?.focus();
                    }
                    else if (e.key === "End") {
                        e.preventDefault();
                        els[els.length - 1]?.focus();
                    }
                    else if (e.key === "Escape" || e.key === "Tab") {
                        e.preventDefault();
                        close();
                    }
                }, children: open &&
                    items.map((it, i) => it === "separator" ? (_jsx("div", { role: "separator", className: "nv-menu__separator" }, `sep-${i}`)) : (_jsxs("div", { role: "menuitem", tabIndex: -1, "aria-disabled": it.disabled || undefined, "data-tone": it.danger ? "danger" : undefined, className: "nv-menu__item", onClick: () => {
                            if (it.disabled)
                                return;
                            close();
                            it.onSelect();
                        }, onKeyDown: (e) => {
                            if ((e.key === "Enter" || e.key === " ") && !it.disabled) {
                                e.preventDefault();
                                close();
                                it.onSelect();
                            }
                        }, children: [it.icon && _jsx(Icon, { name: it.icon }), _jsx("span", { className: "nv-menu__label", children: it.label }), it.shortcut && _jsx("kbd", { className: "nv-menu__shortcut", children: it.shortcut })] }, it.label))) })] }));
}
/** A short announcement with a tag, like “New · Search everything with ⌘K →”. Use one at a time,
 *  at the top of a page or above a heading. */
export function BadgeGroup({ badge, children, tone = "accent", href, onClick, badgeEnd, className }) {
    const inner = (_jsxs(_Fragment, { children: [!badgeEnd && _jsx("span", { className: "nv-badge-group__badge", children: badge }), " ", _jsx("span", { className: "nv-badge-group__text", children: children }), badgeEnd && (_jsxs(_Fragment, { children: [" ", _jsx("span", { className: "nv-badge-group__badge", children: badge })] })), (href || onClick) && _jsx(Icon, { name: "arrow-right", className: "nv-badge-group__arrow" })] }));
    const common = { className: cx("nv-badge-group", className), "data-tone": tone, "data-end": badgeEnd ? "" : undefined };
    if (href) {
        return (_jsx("a", { ...common, href: href, children: inner }));
    }
    if (onClick) {
        return (_jsx("button", { ...common, type: "button", onClick: onClick, children: inner }));
    }
    return _jsx("span", { ...common, children: inner });
}
