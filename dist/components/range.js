"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId } from "react";
import { cx } from "../lib/cx.js";
import { useControllable } from "../lib/hooks.js";
/** A slider for choosing a number where the exact value matters less than the feel: a volume, a
 *  discount, a budget. It is the browser's own range input, so keyboard and screen readers work
 *  as people expect. For exact numbers, use a text field. */
export function Range({ value, defaultValue, onChange, min = 0, max = 100, step = 1, formatValue, label, marks, className, id, style, ...props }) {
    const [v, setV] = useControllable(value, defaultValue ?? min, onChange);
    const auto = useId();
    const inputId = id ?? auto;
    const pct = max === min ? 0 : ((v - min) / (max - min)) * 100;
    const shown = formatValue ? formatValue(v) : v;
    return (_jsxs("div", { className: cx("nv-range", className), style: style, children: [(label || formatValue) && (_jsxs("div", { className: "nv-range__top", children: [label && (_jsx("label", { htmlFor: inputId, className: "nv-label", children: label })), _jsx("output", { htmlFor: inputId, className: "nv-range__value", children: shown })] })), _jsx("input", { id: inputId, type: "range", className: "nv-range__input", min: min, max: max, step: step, value: v, "aria-valuetext": typeof shown === "string" || typeof shown === "number" ? String(shown) : undefined, style: { ["--nv-range-fill"]: `${pct}%` }, onChange: (e) => setV(Number(e.target.value)), ...props }), marks && (_jsx("div", { className: "nv-range__marks", "aria-hidden": "true", children: marks.map((m) => (_jsx("span", { style: { insetInlineStart: `${((m.value - min) / (max - min)) * 100}%` }, children: m.label }, m.value))) }))] }));
}
