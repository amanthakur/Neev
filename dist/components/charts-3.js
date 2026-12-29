"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useState } from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { _useWidth as useWidth } from "./chart.js";
const tone = (i) => `var(--nv-chart-${(i % 5) + 1})`;
function Caption({ id, title, description, hidden }) {
    return (_jsxs("figcaption", { className: hidden ? "nv-sr-only" : "nv-chart__caption", children: [_jsx("span", { id: `${id}-t`, className: "nv-chart__title", children: title }), description && (_jsx("span", { id: `${id}-d`, className: "nv-chart__description", children: description }))] }));
}
/** How an amount splits and flows between stages: traffic to sign-ups, money in to money out.
 *  Every flow is also listed in a table for screen readers. */
export function SankeyChart({ hideCaption, nodes, links, title, description, format = (v) => v.toLocaleString(), height = 320, className }) {
    const tr = useLabels();
    const id = useId();
    const [ref, width] = useWidth();
    const [hover, setHover] = useState(null);
    // Column = longest path from a node with no incoming flow.
    const col = new Map(nodes.map((n) => [n.id, 0]));
    for (let pass = 0; pass < nodes.length; pass++) {
        for (const l of links)
            col.set(l.target, Math.max(col.get(l.target) ?? 0, (col.get(l.source) ?? 0) + 1));
    }
    const cols = Math.max(0, ...col.values()) + 1;
    const sum = (ls) => ls.reduce((t, l) => t + l.value, 0);
    const valueOf = (n) => Math.max(sum(links.filter((l) => l.source === n)), sum(links.filter((l) => l.target === n)));
    const nodeW = 12;
    const gap = 14;
    const inner = Math.max(1, width - nodeW);
    const columns = Array.from({ length: cols }, (_, c) => nodes.filter((n) => col.get(n.id) === c));
    const scale = Math.min(...columns.map((list) => (height - gap * Math.max(0, list.length - 1)) / Math.max(1, list.reduce((t, n) => t + valueOf(n.id), 0))));
    const placed = new Map();
    columns.forEach((list, c) => {
        const total = list.reduce((t, n) => t + valueOf(n.id) * scale, 0) + gap * Math.max(0, list.length - 1);
        let y = (height - total) / 2;
        for (const n of list) {
            const h = Math.max(2, valueOf(n.id) * scale);
            placed.set(n.id, { ...n, col: c, value: valueOf(n.id), x: cols < 2 ? 0 : (c / (cols - 1)) * inner, y, h, color: n.color ?? tone(nodes.indexOf(n)) });
            y += h + gap;
        }
    });
    // Where each flow leaves its source and enters its target, stacked in order.
    const outY = new Map();
    const inY = new Map();
    const bands = links.map((l) => {
        const s = placed.get(l.source);
        const t = placed.get(l.target);
        if (!s || !t)
            return null;
        const w = l.value * scale;
        const y0 = s.y + (outY.get(s.id) ?? 0);
        const y1 = t.y + (inY.get(t.id) ?? 0);
        outY.set(s.id, (outY.get(s.id) ?? 0) + w);
        inY.set(t.id, (inY.get(t.id) ?? 0) + w);
        const x0 = s.x + nodeW;
        const x1 = t.x;
        const mid = (x0 + x1) / 2;
        const d = `M${x0} ${y0} C${mid} ${y0} ${mid} ${y1} ${x1} ${y1} L${x1} ${y1 + w} C${mid} ${y1 + w} ${mid} ${y0 + w} ${x0} ${y0 + w} Z`;
        return { d, color: s.color, label: tr("{from} to {to}: {amount}", { from: s.label, to: t.label, amount: format(l.value) }) };
    });
    return (_jsxs("figure", { className: cx("nv-sankey", className), "aria-labelledby": `${id}-t`, "aria-describedby": description ? `${id}-d` : undefined, children: [_jsx(Caption, { id: id, title: title, description: description, hidden: hideCaption }), _jsxs("div", { ref: ref, className: "nv-sankey__plot", style: { height }, children: [width > 0 && (_jsxs("svg", { width: width, height: height, "aria-hidden": "true", children: [bands.map((b, i) => b ? (_jsx("path", { d: b.d, fill: b.color, className: "nv-sankey__link", "data-dim": hover !== null && hover !== i ? "" : undefined, onPointerEnter: () => setHover(i), onPointerLeave: () => setHover(null), children: _jsx("title", { children: b.label }) }, i)) : null), [...placed.values()].map((n) => {
                                const right = n.col < cols - 1;
                                return (_jsxs("g", { children: [_jsx("rect", { x: n.x, y: n.y, width: nodeW, height: n.h, rx: "3", fill: n.color }), _jsx("text", { className: "nv-sankey__label", x: right ? n.x + nodeW + 8 : n.x - 8, y: n.y + n.h / 2, dy: "-0.2em", textAnchor: right ? "start" : "end", children: n.label }), _jsx("text", { className: "nv-sankey__value", x: right ? n.x + nodeW + 8 : n.x - 8, y: n.y + n.h / 2, dy: "1em", textAnchor: right ? "start" : "end", children: format(n.value) })] }, n.id));
                            })] })), hover !== null && bands[hover] && (_jsx("p", { className: "nv-sankey__tip", "aria-hidden": "true", children: bands[hover].label }))] }), _jsx("div", { className: "nv-sr-only", children: _jsxs("table", { children: [_jsx("caption", { children: title }), _jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { scope: "col", children: tr("From") }), _jsx("th", { scope: "col", children: tr("To") }), _jsx("th", { scope: "col", children: tr("Amount") })] }) }), _jsx("tbody", { children: links.map((l, i) => (_jsxs("tr", { children: [_jsx("td", { children: placed.get(l.source)?.label ?? l.source }), _jsx("td", { children: placed.get(l.target)?.label ?? l.target }), _jsx("td", { children: format(l.value) })] }, i))) })] }) })] }));
}
/** A half-circle meter split into parts: devices, plans, budget used. The legend gives every
 *  value, so nothing depends on colour or the arc. */
export function RadialBarChart({ hideCaption, data, title, description, max, centre, centreLabel, format = (v) => v.toLocaleString(), className }) {
    const id = useId();
    const total = data.reduce((t, d) => t + d.value, 0);
    const full = Math.max(max ?? total, total, 1);
    const r = 80;
    const len = Math.PI * r;
    const gapLen = data.length > 1 ? 3 : 0;
    const lengths = data.map((d) => (d.value / full) * len);
    const starts = lengths.map((_, i) => lengths.slice(0, i).reduce((a, b) => a + b, 0));
    return (_jsxs("figure", { className: cx("nv-radial", className), "aria-labelledby": `${id}-t`, "aria-describedby": description ? `${id}-d` : undefined, children: [_jsx(Caption, { id: id, title: title, description: description, hidden: hideCaption }), _jsxs("div", { className: "nv-radial__chart", children: [_jsxs("svg", { viewBox: "0 0 200 110", "aria-hidden": "true", children: [_jsx("path", { d: `M20 100 A${r} ${r} 0 0 1 180 100`, className: "nv-radial__track" }), data.map((d, i) => lengths[i] > 0 ? (_jsx("path", { d: `M20 100 A${r} ${r} 0 0 1 180 100`, className: "nv-radial__part", stroke: d.color ?? tone(i), strokeDasharray: `${Math.max(0.01, lengths[i] - gapLen)} ${len}`, strokeDashoffset: -starts[i] }, d.label)) : null)] }), _jsxs("div", { className: "nv-radial__centre", "aria-hidden": "true", children: [_jsx("strong", { children: centre ?? format(total) }), centreLabel && _jsx("span", { children: centreLabel })] })] }), _jsx("ul", { className: "nv-radial__legend", children: data.map((d, i) => (_jsxs("li", { children: [_jsx("span", { className: "nv-swatch", style: { background: d.color ?? tone(i) }, "aria-hidden": "true" }), _jsx("span", { className: "nv-radial__label", children: d.label }), _jsxs("span", { className: "nv-radial__value", children: [format(d.value), _jsxs("span", { className: "nv-radial__share", children: [" ", Math.round((d.value / full) * 100), "%"] })] })] }, d.label))) })] }));
}
/** One bar split by stage, with each stage's count and share below. For a pipeline, a queue or a
 *  status mix where the parts add up to a whole. */
export function StageBars({ hideCaption, stages, title, description, format = (v) => v.toLocaleString(), unit, className }) {
    const id = useId();
    const total = stages.reduce((t, s) => t + s.value, 0) || 1;
    return (_jsxs("figure", { className: cx("nv-stage-bars", className), "aria-labelledby": `${id}-t`, "aria-describedby": description ? `${id}-d` : undefined, children: [_jsx(Caption, { id: id, title: title, description: description, hidden: hideCaption }), _jsxs("p", { className: "nv-stage-bars__total", children: [_jsx("strong", { children: format(stages.reduce((t, s) => t + s.value, 0)) }), unit && ` ${unit}`] }), _jsx("div", { className: "nv-stage-bars__bar", "aria-hidden": "true", children: stages.map((s, i) => s.value > 0 ? _jsx("span", { style: { "--w": `${(s.value / total) * 100}%`, background: s.color ?? tone(i) } }, s.label) : null) }), _jsx("ol", { className: "nv-stage-bars__list", children: stages.map((s, i) => (_jsxs("li", { children: [_jsx("span", { className: "nv-swatch", style: { background: s.color ?? tone(i) }, "aria-hidden": "true" }), _jsx("span", { className: "nv-stage-bars__label", children: s.label }), _jsx("span", { className: "nv-stage-bars__value", children: format(s.value) }), _jsxs("span", { className: "nv-stage-bars__share", children: [Math.round((s.value / total) * 100), "%"] })] }, s.label))) })] }));
}
