"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { Icon } from "../lib/icons.js";
import { reducedMotion, useFlipList } from "../lib/motion.js";
let items = [];
let nextId = 1;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());
function push(title, options = {}) {
    const id = nextId++;
    items = [...items, { id, title, ...options }].slice(-5);
    emit();
    return id;
}
/** Shows a brief message in the corner. Name it after what just happened: "Order created".
 *  Put one <Toaster /> in your layout. */
export const toast = Object.assign(push, {
    success: (title, o = {}) => push(title, { ...o, tone: "success" }),
    error: (title, o = {}) => push(title, { ...o, tone: "error" }),
    warning: (title, o = {}) => push(title, { ...o, tone: "warning" }),
    info: (title, o = {}) => push(title, { ...o, tone: "info" }),
    dismiss: (id) => {
        items = id === undefined ? [] : items.filter((t) => t.id !== id);
        emit();
    },
});
const subscribe = (l) => {
    listeners.add(l);
    return () => listeners.delete(l);
};
const snapshot = () => items;
const empty = [];
const ICON = {
    neutral: null,
    success: "check-circle",
    error: "alert-circle",
    warning: "alert",
    info: "info",
};
function ToastCard({ item, paused }) {
    const tr = useLabels();
    const tone = item.tone ?? "neutral";
    const duration = item.duration ?? (tone === "error" ? 10000 : 5000);
    const left = useRef(duration);
    const card = useRef(null);
    const leaving = useRef(() => { });
    useEffect(() => {
        if (paused || !Number.isFinite(duration))
            return;
        const start = Date.now();
        const t = setTimeout(() => leaving.current(), left.current);
        return () => {
            clearTimeout(t);
            left.current -= Date.now() - start;
        };
    }, [paused, duration, item.id]);
    // Leaves the way it came, then goes. The others glide into the space.
    const leave = () => {
        const el = card.current;
        if (!el || typeof el.animate !== "function" || reducedMotion())
            return toast.dismiss(item.id);
        el.animate([{}, { opacity: 0, translate: "0 8px", scale: "0.96" }], { duration: 140, easing: "ease-out", fill: "forwards" }).onfinish = () => toast.dismiss(item.id);
    };
    useEffect(() => {
        leaving.current = leave;
    });
    const icon = ICON[tone];
    const actions = [...(item.action ? [item.action] : []), ...(item.actions ?? [])].slice(0, 2);
    return (_jsxs("li", { ref: card, "data-flip-key": item.id, className: "nv-toast", "data-tone": tone, "data-appearance": item.appearance === "bold" ? "bold" : undefined, "data-actions": actions.length > 1 ? "" : undefined, children: [icon && _jsx(Icon, { name: icon, className: "nv-toast__icon" }), _jsxs("div", { className: "nv-toast__text", children: [_jsx("p", { className: "nv-toast__title", children: item.title }), item.description && _jsx("p", { className: "nv-toast__description", children: item.description })] }), actions.length > 0 && (_jsx("div", { className: "nv-toast__actions", children: actions.map((a) => (_jsx("button", { type: "button", className: "nv-toast__action", onClick: () => {
                        a.onClick();
                        leave();
                    }, children: a.label }, a.label))) })), _jsx("button", { type: "button", className: "nv-toast__close", "aria-label": tr("Dismiss"), onClick: leave, children: _jsx(Icon, { name: "close" }) })] }));
}
/** Where toasts appear. Messages are read out by screen readers politely, without interrupting.
 *  Timers pause while the pointer or keyboard focus is on a toast. */
export function Toaster({ position = "bottom-right", className }) {
    const tr = useLabels();
    const list = useSyncExternalStore(subscribe, snapshot, () => empty);
    const [paused, setPaused] = useState(false);
    const stack = useFlipList({ duration: 320, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
    return (_jsx("section", { "aria-label": tr("Notifications"), className: cx("nv-toaster", className), "data-position": position, children: _jsx("ol", { ref: stack, "aria-live": "polite", "aria-relevant": "additions text", onPointerEnter: () => setPaused(true), onPointerLeave: () => setPaused(false), onFocus: () => setPaused(true), onBlur: () => setPaused(false), children: list.map((item) => (_jsx(ToastCard, { item: item, paused: paused }, item.id))) }) }));
}
