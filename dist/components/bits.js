"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useCallback, useEffect, useRef, useState } from "react";
import { cx } from "../lib/cx.js";
import { label, useLabels } from "../lib/labels.js";
import { useIsoLayoutEffect } from "../lib/hooks.js";
import { Icon } from "../lib/icons.js";
import { Button } from "./button.js";
import { Dialog, DialogContent, DialogFooter } from "./dialog.js";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./dropdown-menu.js";
/** A small count next to a tab, a nav item or a button. */
export function CounterLabel({ count, max = 99, tone = "neutral", label, hideZero, className }) {
    const tr = useLabels();
    if (hideZero && count === 0)
        return null;
    const shown = count > max ? `${max}+` : count.toLocaleString();
    return (_jsxs("span", { className: cx("nv-counter", className), "data-tone": tone, children: [_jsx("span", { "aria-hidden": label ? true : undefined, children: shown }), label && _jsx("span", { className: "nv-sr-only", children: `${count > max ? tr("More than {max}", { max }) : count.toLocaleString()} ${label}` })] }));
}
/* ---------- Keybinding hint ---------- */
const NAMES = {
    mod: ["⌘", "Ctrl", label("Command")],
    meta: ["⌘", "Win", label("Command")],
    ctrl: ["⌃", "Ctrl", label("Control")],
    control: ["⌃", "Ctrl", label("Control")],
    alt: ["⌥", "Alt", label("Option")],
    option: ["⌥", "Alt", label("Option")],
    shift: ["⇧", "Shift", label("Shift")],
    enter: ["↵", "Enter", label("Enter")],
    escape: ["Esc", "Esc", label("Escape")],
    esc: ["Esc", "Esc", label("Escape")],
    backspace: ["⌫", "Backspace", label("Backspace")],
    tab: ["⇥", "Tab", label("Tab")],
    up: ["↑", "↑", label("Up")],
    down: ["↓", "↓", label("Down")],
    left: ["←", "←", label("Left")],
    right: ["→", "→", label("Right")],
    space: ["Space", "Space", label("Space")],
};
function useIsMac() {
    const [mac, setMac] = useState(false);
    useIsoLayoutEffect(() => {
        setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
    }, []);
    return mac;
}
/** Shows a keyboard shortcut. Say it in words too where people need it; this is a hint. */
export function KeybindingHint({ keys, size = "md", className }) {
    const tr = useLabels();
    const mac = useIsMac();
    const chords = keys.trim().split(/\s+/).map((c) => c.split("+").filter(Boolean));
    const spoken = chords.map((c) => c.map((k) => NAMES[k.toLowerCase()] ? tr(NAMES[k.toLowerCase()][2]) : k.toUpperCase()).join(" ")).join(tr(", then "));
    return (_jsxs("kbd", { className: cx("nv-kbd-hint", className), "data-size": size, children: [_jsx("span", { className: "nv-sr-only", children: spoken }), chords.map((c, i) => (_jsx("span", { className: "nv-kbd-hint__chord", "aria-hidden": "true", children: c.map((k, j) => {
                    const name = NAMES[k.toLowerCase()];
                    return _jsx("kbd", { children: name ? name[mac ? 0 : 1] : k.length === 1 ? k.toUpperCase() : k }, j);
                }) }, i)))] }));
}
/* ---------- Relative time ---------- */
const STEPS = [
    ["second", 60],
    ["minute", 60],
    ["hour", 24],
    ["day", 7],
    ["week", 4.35],
    ["month", 12],
    ["year", Infinity],
];
/** "3 minutes ago", "in 2 days". */
export function formatRelative(date, now = new Date(), locale) {
    let value = (date.getTime() - now.getTime()) / 1000;
    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
    for (const [unit, size] of STEPS) {
        if (Math.abs(value) < size)
            return unit === "second" && Math.abs(value) < 45 ? rtf.format(0, "second") : rtf.format(Math.round(value), unit);
        value /= size;
    }
    return rtf.format(Math.round(value), "year");
}
/** A time that reads as "3 hours ago" and keeps itself current. The exact date and time are in its
 *  title and its datetime attribute. */
export function RelativeTime({ date, switchAfterDays, locale, className }) {
    const d = new Date(date);
    const [now, setNow] = useState(() => new Date());
    useEffect(() => {
        const t = setInterval(() => setNow(new Date()), 30_000);
        return () => clearInterval(t);
    }, []);
    const full = d.toLocaleString(locale, { dateStyle: "long", timeStyle: "short" });
    const old = switchAfterDays !== undefined && Math.abs(now.getTime() - d.getTime()) > switchAfterDays * 86_400_000;
    const text = old ? d.toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" }) : formatRelative(d, now, locale);
    return (_jsx("time", { className: cx("nv-relative-time", className), dateTime: d.toISOString(), title: full, suppressHydrationWarning: true, children: text }));
}
/** Copies a value and confirms it with a tick and “Copied”, said to screen readers too. */
export function CopyButton({ value, label: labelProp, iconOnly, size = "md", variant = "secondary", onCopy, className }) {
    const tr = useLabels();
    const label = labelProp === undefined ? tr("Copy") : labelProp;
    const [state, setState] = useState("idle");
    const timer = useRef(undefined);
    useEffect(() => () => clearTimeout(timer.current), []);
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(value);
            setState("done");
            onCopy?.();
        }
        catch {
            setState("failed");
        }
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setState("idle"), 2000);
    };
    const shown = state === "done" ? tr("Copied") : state === "failed" ? tr("Couldn’t copy") : label;
    const icon = state === "done" ? "check" : state === "failed" ? "x-circle" : "copy";
    const iconSize = (size === "md" ? "icon" : `icon-${size}`);
    return (_jsxs(_Fragment, { children: [_jsx(Button, { variant: variant, size: iconOnly ? iconSize : size, icon: icon, "aria-label": iconOnly ? label : undefined, title: iconOnly ? shown : undefined, className: cx("nv-copy", className), "data-state": state, onClick: copy, children: !iconOnly && shown }), _jsx("span", { className: "nv-sr-only", role: "status", children: state === "done" ? tr("Copied") : state === "failed" ? tr("Couldn’t copy. Select the text and copy it yourself.") : "" })] }));
}
/** Cuts long text with an ellipsis, like a branch name or a file path, and keeps the full text in
 *  the title. Use it only where the start of the text is enough to recognise it. */
export function Truncate({ children, title, maxWidth, lines, inline, className }) {
    const style = { maxWidth: typeof maxWidth === "number" ? `${maxWidth}px` : maxWidth, "--lines": lines };
    return (_jsx("span", { className: cx("nv-truncate", className), title: title, "data-inline": inline ? "" : undefined, "data-lines": lines ? "" : undefined, style: style, children: children }));
}
/** A section people open when they need it: advanced settings, a long explanation, an answer in
 *  an FAQ. Built on the browser's <details>, so it works before scripts load and find-in-page
 *  opens it. */
export function Details({ summary, children, defaultOpen, name, appearance = "default", onToggle, className }) {
    return (_jsxs("details", { className: cx("nv-details", className), "data-appearance": appearance, open: defaultOpen, name: name, onToggle: (e) => onToggle?.(e.currentTarget.open), children: [_jsxs("summary", { className: "nv-details__summary", children: [_jsx(Icon, { name: "chevron-right", className: "nv-details__chevron" }), _jsx("span", { children: summary })] }), _jsx("div", { className: "nv-details__body", children: children })] }));
}
/** A short dialog that asks people to confirm one action. Focus starts on Cancel, so Enter never
 *  deletes anything by accident. */
export function ConfirmationDialog({ open, onClose, title, description, confirmLabel: confirmLabelProp, cancelLabel: cancelLabelProp, tone = "default", children }) {
    const tr = useLabels();
    const confirmLabel = confirmLabelProp === undefined ? tr("Confirm") : confirmLabelProp;
    const cancelLabel = cancelLabelProp === undefined ? tr("Cancel") : cancelLabelProp;
    const answered = useRef(false);
    const cancel = useRef(null);
    // Runs after the dialog opens (its effect runs first), so focus starts on Cancel.
    useEffect(() => {
        if (open)
            cancel.current?.focus();
    }, [open]);
    const answer = (yes) => {
        answered.current = true;
        onClose(yes);
    };
    return (_jsx(Dialog, { open: open, onOpenChange: (next) => {
            if (!next && !answered.current)
                onClose(false);
            answered.current = false;
        }, children: _jsxs(DialogContent, { title: title, description: description, size: "sm", appearance: tone === "danger" ? "danger" : "default", showClose: false, children: [children, _jsxs(DialogFooter, { children: [_jsx(Button, { ref: cancel, onClick: () => answer(false), children: cancelLabel }), _jsx(Button, { variant: tone === "danger" ? "danger" : "primary", onClick: () => answer(true), children: confirmLabel })] })] }) }));
}
/** Ask before an action from anywhere in your code: `if (await confirm({ title: "Delete order?" }))`.
 *  Render the returned element once in the component. */
export function useConfirm() {
    const [request, setRequest] = useState(null);
    const confirm = useCallback((options) => new Promise((resolve) => setRequest({ ...options, resolve })), []);
    const element = request ? (_jsx(ConfirmationDialog, { ...request, open: true, onClose: (yes) => {
            request.resolve(yes);
            setRequest(null);
        } })) : null;
    return [confirm, element];
}
/** Links across the top of a page, with a line under the current one. What doesn't fit moves into
 *  a More menu; the current page always stays in view. For switching panels on one page, use Tabs. */
export function UnderlineNav({ items, label, className }) {
    const tr = useLabels();
    const list = useRef(null);
    const widths = useRef(null);
    const [shown, setShown] = useState(items.length);
    const signature = items.map((i) => `${i.label}:${i.counter ?? ""}:${typeof i.icon === "object" ? i.icon.name : i.icon ?? ""}`).join("|");
    const measured = useRef("");
    useIsoLayoutEffect(() => {
        const el = list.current;
        if (!el)
            return;
        const fit = () => {
            if (measured.current !== signature) {
                const lis = [...el.querySelectorAll(":scope > li[data-item]")];
                // Measure with every item in place; show them all first if some are in the menu.
                if (lis.length !== items.length)
                    return setShown(items.length);
                widths.current = [...lis].sort((a, b) => Number(a.dataset.item) - Number(b.dataset.item)).map((li) => li.offsetWidth);
                measured.current = signature;
            }
            if (!widths.current)
                return;
            const w = widths.current;
            const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
            const total = w.reduce((a, b) => a + b + gap, -gap);
            if (total <= el.clientWidth)
                return setShown(items.length);
            let room = el.clientWidth - 72; // the More button
            let count = 0;
            while (count < w.length && room - (w[count] + gap) >= 0)
                room -= w[count++] + gap;
            setShown(Math.max(1, count));
        };
        fit();
        const ro = new ResizeObserver(fit);
        ro.observe(el);
        return () => ro.disconnect();
    }, [signature, shown]);
    // Keep the current page in view: swap it into the last visible slot.
    const order = items.map((_, i) => i);
    const cur = items.findIndex((i) => i.current);
    if (shown < items.length && cur >= shown) {
        order.splice(cur, 1);
        order.splice(shown - 1, 0, cur);
    }
    const visible = order.slice(0, shown);
    const hidden = order.slice(shown);
    const content = (it) => (_jsxs(_Fragment, { children: [it.icon && _jsx(Icon, { name: it.icon }), _jsx("span", { "data-text": it.label, children: it.label }), it.counter !== undefined && _jsx(CounterLabel, { count: it.counter })] }));
    return (_jsx("nav", { "aria-label": label, className: cx("nv-underline-nav", className), children: _jsxs("ul", { ref: list, children: [visible.map((i) => {
                    const it = items[i];
                    return (_jsx("li", { "data-item": i, children: it.href ? (_jsx("a", { href: it.href, className: "nv-underline-nav__item", "aria-current": it.current ? "page" : undefined, onClick: it.onClick, children: content(it) })) : (_jsx("button", { type: "button", className: "nv-underline-nav__item", "aria-current": it.current ? "page" : undefined, onClick: it.onClick, children: content(it) })) }, i));
                }), hidden.length > 0 && (_jsx("li", { children: _jsxs(DropdownMenu, { children: [_jsx(DropdownMenuTrigger, { variant: "ghost", size: "sm", iconEnd: "chevron-down", children: tr("More") }), _jsx(DropdownMenuContent, { align: "end", label: tr("More in {label}", { label: label.toLowerCase() }), children: hidden.map((i) => (_jsxs(DropdownMenuItem, { icon: items[i].icon, onSelect: () => {
                                        if (items[i].onClick)
                                            items[i].onClick();
                                        else if (items[i].href)
                                            window.location.assign(items[i].href);
                                    }, children: [items[i].label, items[i].counter !== undefined && ` (${items[i].counter})`] }, i))) })] }) }))] }) }));
}
