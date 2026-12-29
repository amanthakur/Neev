"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import {} from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { Icon } from "../lib/icons.js";
/** Shows that something is loading when you can't say how long it will take. Under a second, show
 *  nothing; for page content, a Skeleton shows the shape that is coming. */
export function Spinner({ size = "md", appearance = "inherit", label: labelProp, className }) {
    const tr = useLabels();
    const label = labelProp === undefined ? tr("Loading") : labelProp;
    return (_jsxs("span", { className: cx("nv-spinner", className), "data-size": size, "data-appearance": appearance, role: "status", children: [_jsxs("svg", { viewBox: "0 0 24 24", "aria-hidden": "true", children: [_jsx("circle", { cx: "12", cy: "12", r: "9.5", className: "nv-spinner__track" }), _jsx("circle", { cx: "12", cy: "12", r: "9.5", className: "nv-spinner__arc" })] }), _jsx("span", { className: "nv-sr-only", children: label })] }));
}
/** Shows how far a task has got: an upload, an import, a setup. */
export function ProgressBar({ value, label, showLabel, appearance = "default", className }) {
    const pct = value === undefined ? undefined : Math.round(Math.max(0, Math.min(1, value)) * 100);
    return (_jsxs("div", { className: cx("nv-progress", className), "data-appearance": appearance, children: [showLabel && (_jsxs("div", { className: "nv-progress__top", "aria-hidden": "true", children: [_jsx("span", { children: label }), pct !== undefined && _jsxs("span", { className: "nv-progress__pct", children: [pct, "%"] })] })), _jsx("div", { className: "nv-progress__track", role: "progressbar", "aria-label": label, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": pct, "data-indeterminate": pct === undefined ? "" : undefined, children: _jsx("span", { className: "nv-progress__fill", style: pct === undefined ? undefined : { width: `${pct}%` } }) })] }));
}
/** Small dots for where you are in a short sequence: onboarding cards, a carousel, a tour. For
 *  named steps in a process, use ProgressTracker. */
export function ProgressDots({ count, selected, onSelect, label: labelProp, size = "md", className }) {
    const tr = useLabels();
    const label = labelProp === undefined ? tr("Step") : labelProp;
    if (!onSelect) {
        return (_jsx("div", { className: cx("nv-dots", className), "data-size": size, role: "img", "aria-label": tr("{label} {position} of {count}", { label, position: selected + 1, count }), children: Array.from({ length: count }, (_, i) => (_jsx("span", { className: "nv-dots__dot", "data-current": i === selected ? "" : undefined }, i))) }));
    }
    return (_jsx("div", { className: cx("nv-dots", className), "data-size": size, role: "group", "aria-label": label, children: Array.from({ length: count }, (_, i) => (_jsx("button", { type: "button", className: "nv-dots__dot", "data-current": i === selected ? "" : undefined, "aria-current": i === selected ? "step" : undefined, "aria-label": tr("{label} {position} of {count}", { label, position: i + 1, count }), onClick: () => onSelect(i) }, i))) }));
}
/** The named steps of a process and where people are in it: checkout, setup, an order's journey. */
export function ProgressTracker({ steps, label: labelProp, className }) {
    const tr = useLabels();
    const label = labelProp === undefined ? tr("Progress") : labelProp;
    const done = steps.filter((s) => s.status === "done").length;
    return (_jsxs("nav", { className: cx("nv-tracker", className), "aria-label": label, children: [_jsx("ol", { style: { ["--nv-tracker-count"]: steps.length }, children: steps.map((s, i) => {
                    const inner = (_jsxs(_Fragment, { children: [_jsx("span", { className: "nv-tracker__marker", "aria-hidden": "true", children: s.status === "done" ? _jsx(Icon, { name: "check" }) : i + 1 }), _jsx("span", { className: "nv-tracker__label", children: s.label }), s.status === "done" && _jsx("span", { className: "nv-sr-only", children: tr(", done") })] }));
                    const clickable = s.status === "done" && (s.href || s.onClick);
                    return (_jsx("li", { className: "nv-tracker__step", "data-status": s.status, "aria-current": s.status === "current" ? "step" : undefined, children: clickable && s.href ? (_jsx("a", { className: "nv-tracker__link", href: s.href, children: inner })) : clickable ? (_jsx("button", { type: "button", className: "nv-tracker__link", onClick: s.onClick, children: inner })) : (_jsx("span", { className: "nv-tracker__link", "aria-disabled": s.status === "disabled" || undefined, children: inner })) }, s.id));
                }) }), _jsxs("span", { className: "nv-sr-only", children: [done, " ", tr("of"), " ", steps.length, " ", tr("steps done")] })] }));
}
