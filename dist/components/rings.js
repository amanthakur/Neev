import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId } from "react";
import { cx } from "../lib/cx.js";
import { LabelWords } from "../lib/labels.js";
const clamp = (v) => Math.max(0, Math.min(1, v));
/** How full or how done something is, as a ring: storage used, profile complete, a quota. */
export function ProgressCircle({ value, label, size = "md", children, tone = "accent", className }) {
    const pct = Math.round(clamp(value) * 100);
    const r = 42;
    const c = 2 * Math.PI * r;
    return (_jsxs("div", { className: cx("nv-ring", className), "data-size": size, "data-tone": tone, role: "progressbar", "aria-label": label, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": pct, children: [_jsxs("svg", { viewBox: "0 0 100 100", "aria-hidden": "true", children: [_jsx("circle", { cx: "50", cy: "50", r: r, className: "nv-ring__track" }), _jsx("circle", { cx: "50", cy: "50", r: r, className: "nv-ring__bar", strokeDasharray: c, strokeDashoffset: c * (1 - clamp(value)) })] }), children !== null && (_jsx("span", { className: "nv-ring__centre", "aria-hidden": "true", children: children ?? `${pct}%` }))] }));
}
/** Several measures as rings inside each other, with a legend that gives each value in words. */
export function Gauge({ rings, label, centre, size = "md", className }) {
    const id = useId();
    return (_jsxs("figure", { className: cx("nv-gauge", className), "data-size": size, "aria-labelledby": `${id}-cap`, children: [_jsx("figcaption", { id: `${id}-cap`, className: "nv-sr-only", children: label }), _jsxs("div", { className: "nv-gauge__rings", "aria-hidden": "true", children: [_jsx("svg", { viewBox: "0 0 100 100", children: rings.slice(0, 4).map((ring, i) => {
                            const r = 44 - i * 11;
                            const c = 2 * Math.PI * r;
                            return (_jsxs("g", { style: { color: `var(--nv-chart-${i + 1})` }, children: [_jsx("circle", { cx: "50", cy: "50", r: r, className: "nv-ring__track" }), _jsx("circle", { cx: "50", cy: "50", r: r, className: "nv-ring__bar", strokeDasharray: c, strokeDashoffset: c * (1 - clamp(ring.value)) })] }, ring.label));
                        }) }), centre && _jsx("span", { className: "nv-gauge__centre", children: centre })] }), _jsx("ul", { className: "nv-gauge__legend", children: rings.slice(0, 4).map((ring, i) => (_jsxs("li", { children: [_jsx("span", { className: "nv-gauge__swatch", style: { background: `var(--nv-chart-${i + 1})` }, "aria-hidden": "true" }), _jsx("span", { className: "nv-gauge__label", children: ring.label }), _jsx("span", { className: "nv-gauge__value", children: ring.display ?? `${Math.round(clamp(ring.value) * 100)}%` })] }, ring.label))) })] }));
}
/** Parts of a whole, like orders by channel. Keep it to five parts or fewer; for more, or to compare
 *  sizes closely, use a BarChart. The legend lists every value and share, so the chart never relies
 *  on colour alone. */
export function DonutChart({ data, title, summary, format = (v) => v.toLocaleString(), centre, centreLabel, className }) {
    const id = useId();
    const parts = data.slice(0, 5);
    const total = parts.reduce((s, d) => s + Math.max(0, d.value), 0) || 1;
    const r = 40;
    const c = 2 * Math.PI * r;
    const gap = parts.length > 1 ? 1.5 : 0;
    // Where each part starts along the circle: the sum of the parts before it.
    const lengths = parts.map((d) => (Math.max(0, d.value) / total) * c);
    const starts = lengths.map((_, i) => lengths.slice(0, i).reduce((a, b) => a + b, 0));
    return (_jsxs("figure", { className: cx("nv-donut", className), "aria-labelledby": `${id}-t`, children: [_jsx("figcaption", { id: `${id}-t`, className: "nv-sr-only", children: title }), _jsxs("div", { className: "nv-donut__chart", "aria-hidden": "true", children: [_jsxs("svg", { viewBox: "0 0 100 100", children: [_jsx("circle", { cx: "50", cy: "50", r: r, className: "nv-donut__track" }), parts.map((d, i) => (_jsx("circle", { cx: "50", cy: "50", r: r, className: "nv-donut__seg", style: { stroke: `var(--nv-chart-${i + 1})` }, strokeDasharray: `${Math.max(0, lengths[i] - gap)} ${c}`, strokeDashoffset: -starts[i] }, d.label)))] }), _jsxs("span", { className: "nv-donut__centre", children: [_jsx("strong", { children: centre ?? format(total) }), _jsx("span", { children: centreLabel ?? _jsx(LabelWords, { text: "Total" }) })] })] }), _jsx("ul", { className: "nv-donut__legend", children: parts.map((d, i) => (_jsxs("li", { children: [_jsx("span", { className: "nv-gauge__swatch", style: { background: `var(--nv-chart-${i + 1})` }, "aria-hidden": "true" }), _jsx("span", { className: "nv-gauge__label", children: d.label }), _jsxs("span", { className: "nv-gauge__value", children: [format(d.value), " ", _jsxs("span", { className: "nv-donut__pct", children: [Math.round((Math.max(0, d.value) / total) * 100), "%"] })] })] }, d.label))) }), summary && _jsx("p", { className: "nv-donut__summary", children: summary })] }));
}
