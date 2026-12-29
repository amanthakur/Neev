"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useId, useState } from "react";
import { curve } from "../lib/curve.js";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { _ChartFrame as ChartFrame, _colorOf as colorOf, _num as num, _PAD as PAD, _yAxis as yAxis } from "./chart.js";
const nearest = (e, left, w, n) => {
    const r = e.currentTarget.getBoundingClientRect();
    return Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left - left) / w) * (n - 1))));
};
/** Amounts over time as filled areas. Stacked, it shows how the parts make up the total. */
export function AreaChart(props) {
    const { data, series, stacked = true, format = (v) => v.toLocaleString(), formatAxis, height = 260 } = props;
    const [active, setActive] = useState(null);
    const gid = useId();
    const axisFmt = formatAxis ?? format;
    const tops = data.map((d) => (stacked ? series.reduce((t, s) => t + num(d[s.key]), 0) : Math.max(...series.map((s) => num(d[s.key])))));
    const { top, values, left } = yAxis(Math.max(0, ...tops), 4, axisFmt);
    // Running totals per point, so each layer sits on the one before it.
    const bases = data.map((d) => series.reduce((acc, s, i) => [...acc, (acc[i] ?? 0) + (stacked ? num(d[s.key]) : 0)], [0]));
    return (_jsx(ChartFrame, { ...props, format: format, height: height, active: active, setActive: setActive, children: (width) => {
            const w = Math.max(1, width - left - PAD.right);
            const h = height - PAD.top - PAD.bottom;
            const X = (i) => left + (data.length < 2 ? w / 2 : (i / (data.length - 1)) * w);
            const Y = (v) => PAD.top + h - (v / top) * h;
            const every = Math.max(1, Math.ceil(data.length / Math.max(2, Math.floor(w / 56))));
            const svg = (_jsxs("svg", { width: width, height: height, "aria-hidden": "true", onPointerMove: (e) => setActive(nearest(e, left, w, data.length)), onPointerLeave: () => setActive(null), children: [_jsx("defs", { children: series.map((s, si) => (_jsxs("linearGradient", { id: `${gid}-${si}`, x1: "0", y1: "0", x2: "0", y2: "1", children: [_jsx("stop", { offset: "0%", stopColor: colorOf(s, si), stopOpacity: stacked ? 0.32 : 0.12 }), _jsx("stop", { offset: "100%", stopColor: colorOf(s, si), stopOpacity: stacked ? 0.18 : 0 })] }, s.key))) }), values.map((v) => (_jsxs("g", { className: "nv-chart__grid", children: [_jsx("line", { x1: left, x2: left + w, y1: Y(v), y2: Y(v) }), _jsx("text", { x: left - 8, y: Y(v), dy: "0.32em", textAnchor: "end", children: axisFmt(v) })] }, v))), data.map((d, i) => (i % every === 0 && data.length - 1 - i >= every) || i === data.length - 1 ? (_jsx("text", { className: "nv-chart__x", x: X(i), y: height - 8, textAnchor: "middle", children: String(d[props.x]) }, i)) : null), series.map((s, si) => {
                        const lo = data.map((_, i) => (stacked ? bases[i][si] : 0));
                        const hi = data.map((d, i) => lo[i] + num(d[s.key]));
                        const upper = curve(hi.map((v, i) => [X(i), Y(v)]));
                        const lower = curve(lo.map((v, i) => [X(i), Y(v)]).reverse()).replace("M", "L");
                        return (_jsxs("g", { children: [_jsx("path", { d: `${upper} ${lower} Z`, fill: `url(#${gid}-${si})` }), _jsx("path", { className: "nv-chart__line", d: upper, stroke: colorOf(s, si) })] }, s.key));
                    }), active !== null && (_jsxs(_Fragment, { children: [_jsx("line", { className: "nv-chart__cursor", x1: X(active), x2: X(active), y1: PAD.top, y2: PAD.top + h }), series.map((s, si) => (_jsx("circle", { className: "nv-chart__dot", cx: X(active), cy: Y((stacked ? bases[active][si] : 0) + num(data[active][s.key])), r: "4", fill: colorOf(s, si) }, s.key)))] }))] }));
            return { svg, tipX: active !== null ? X(active) : 0, tipY: PAD.top };
        } }));
}
/** Bars for amounts with a line on top, like monthly orders against a target. */
export function ComboChart(props) {
    const { data, series, lines, format = (v) => v.toLocaleString(), formatAxis, height = 260 } = props;
    const [active, setActive] = useState(null);
    const axisFmt = formatAxis ?? format;
    const max = Math.max(0, ...data.flatMap((d) => series.map((s) => num(d[s.key]))));
    const { top, values, left } = yAxis(max, 4, axisFmt);
    const bars = series.filter((s) => !lines.includes(s.key));
    const n = data.length;
    return (_jsx(ChartFrame, { ...props, format: format, height: height, active: active, setActive: setActive, children: (width) => {
            const w = Math.max(1, width - left - PAD.right);
            const h = height - PAD.top - PAD.bottom;
            const band = w / n;
            const bar = Math.max(3, Math.min(32, (band * 0.64) / Math.max(1, bars.length)));
            const Y = (v) => PAD.top + h - (v / top) * h;
            const cx = (i) => left + i * band + band / 2;
            const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(w / 56))));
            const svg = (_jsxs("svg", { width: width, height: height, "aria-hidden": "true", onPointerMove: (e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    setActive(Math.max(0, Math.min(n - 1, Math.floor((e.clientX - r.left - left) / band))));
                }, onPointerLeave: () => setActive(null), children: [values.map((v) => (_jsxs("g", { className: "nv-chart__grid", children: [_jsx("line", { x1: left, x2: left + w, y1: Y(v), y2: Y(v) }), _jsx("text", { x: left - 8, y: Y(v), dy: "0.32em", textAnchor: "end", children: axisFmt(v) })] }, v))), data.map((d, i) => (_jsxs("g", { className: "nv-chart__band", "data-active": active === i || undefined, children: [_jsx("rect", { className: "nv-chart__hover", x: left + i * band, y: PAD.top, width: band, height: h }), bars.map((s, bi) => {
                                const v = num(d[s.key]);
                                const x0 = cx(i) - (bar * bars.length) / 2 + bi * bar;
                                return _jsx("rect", { className: "nv-chart__bar", x: x0 + 1, y: Y(v), width: Math.max(1, bar - 2), height: Math.max(0, Y(0) - Y(v)), rx: Math.min(5, bar / 3), fill: colorOf(s, series.indexOf(s)) }, s.key);
                            }), ((i % every === 0 && n - 1 - i >= every) || i === n - 1) && (_jsx("text", { className: "nv-chart__x", x: cx(i), y: height - 8, textAnchor: "middle", children: String(d[props.x]) }))] }, i))), series
                        .filter((s) => lines.includes(s.key))
                        .map((s) => {
                        const si = series.indexOf(s);
                        const path = curve(data.map((d, i) => [cx(i), Y(num(d[s.key]))]));
                        return (_jsxs("g", { children: [_jsx("path", { className: "nv-chart__line", d: path, stroke: colorOf(s, si), strokeDasharray: s.dashed ? "5 5" : undefined }), data.map((d, i) => (_jsx("circle", { cx: cx(i), cy: Y(num(d[s.key])), r: active === i ? 4.5 : 3, fill: "var(--nv-surface)", stroke: colorOf(s, si), strokeWidth: "2" }, i)))] }, s.key));
                    })] }));
            return { svg, tipX: active !== null ? cx(active) : 0, tipY: PAD.top };
        } }));
}
/** How two numbers relate, one dot per item: price against units sold, say. */
export function ScatterChart(props) {
    const tr = useLabels();
    const { data, x, y, xLabel, yLabel, group, format = (v) => v.toLocaleString(), formatX = (v) => v.toLocaleString(), height = 280 } = props;
    const [active, setActive] = useState(null);
    // Read points from left to right with the keyboard.
    const sorted = [...data].sort((a, b) => num(a[x]) - num(b[x]));
    const groups = group ? [...new Set(sorted.map((d) => String(d[group])))] : [yLabel];
    const series = [{ key: y, label: yLabel }];
    const { top: yTop, values: yVals, left } = yAxis(Math.max(0, ...sorted.map((d) => num(d[y]))), 4, format);
    const xs = yAxis(Math.max(0, ...sorted.map((d) => num(d[x]))), 5, formatX);
    const labelled = sorted.map((d) => ({ ...d, __x: `${xLabel} ${formatX(num(d[x]))}${group ? `, ${String(d[group])}` : ""}` }));
    return (_jsxs("div", { className: "nv-scatter", children: [_jsx(ChartFrame, { ...props, data: labelled, x: "__x", series: series, format: format, height: height, active: active, setActive: setActive, children: (width) => {
                    const w = Math.max(1, width - left - PAD.right);
                    const h = height - PAD.top - PAD.bottom;
                    const X = (v) => left + (v / xs.top) * w;
                    const Y = (v) => PAD.top + h - (v / yTop) * h;
                    const svg = (_jsxs("svg", { width: width, height: height, "aria-hidden": "true", onPointerMove: (e) => {
                            const r = e.currentTarget.getBoundingClientRect();
                            const px = e.clientX - r.left;
                            const py = e.clientY - r.top;
                            let best = 0;
                            let dist = Infinity;
                            sorted.forEach((d, i) => {
                                const dd = (X(num(d[x])) - px) ** 2 + (Y(num(d[y])) - py) ** 2;
                                if (dd < dist)
                                    [best, dist] = [i, dd];
                            });
                            setActive(dist < 900 ? best : null);
                        }, onPointerLeave: () => setActive(null), children: [yVals.map((v) => (_jsxs("g", { className: "nv-chart__grid", children: [_jsx("line", { x1: left, x2: left + w, y1: Y(v), y2: Y(v) }), _jsx("text", { x: left - 8, y: Y(v), dy: "0.32em", textAnchor: "end", children: format(v) })] }, v))), xs.values.map((v) => (_jsx("text", { className: "nv-chart__x", x: X(v), y: height - 8, textAnchor: "middle", children: formatX(v) }, v))), sorted.map((d, i) => {
                                const gi = groups.indexOf(group ? String(d[group]) : yLabel);
                                return (_jsx("circle", { className: "nv-scatter__dot", cx: X(num(d[x])), cy: Y(num(d[y])), r: active === i ? 6 : 4.5, fill: `var(--nv-chart-${(gi % 5) + 1})`, "data-active": active === i || undefined }, i));
                            })] }));
                    return { svg, tipX: active !== null ? X(num(sorted[active][x])) : 0, tipY: active !== null ? Math.max(PAD.top, Y(num(sorted[active][y])) - 64) : 0 };
                } }), group && (_jsx("ul", { className: "nv-chart__legend", "aria-hidden": "true", children: groups.map((g, i) => (_jsxs("li", { children: [_jsx("i", { style: { background: `var(--nv-chart-${(i % 5) + 1})` } }), g] }, g))) })), _jsxs("p", { className: "nv-scatter__axes", "aria-hidden": "true", children: [tr("Across:"), " ", xLabel, tr(". Up:"), " ", yLabel, "."] })] }));
}
/** Several measures around a circle, to compare a profile at a glance: how two products score on
 *  price, speed, support and so on. Best with 4 to 8 spokes. */
export function RadarChart(props) {
    const { data, series, format = (v) => v.toLocaleString(), height = 300 } = props;
    const [active, setActive] = useState(null);
    const max = props.max ?? Math.max(1, ...data.flatMap((d) => series.map((s) => num(d[s.key]))));
    const n = data.length;
    return (_jsx(ChartFrame, { ...props, format: format, height: height, active: active, setActive: setActive, children: (width) => {
            const r = Math.min(width, height) / 2 - 36;
            const c = { x: width / 2, y: height / 2 };
            const at = (i, v) => {
                const a = (Math.PI * 2 * i) / n - Math.PI / 2;
                return { x: c.x + Math.cos(a) * r * (v / max), y: c.y + Math.sin(a) * r * (v / max) };
            };
            const ring = (f) => data.map((_, i) => at(i, max * f)).map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ") + " Z";
            const svg = (_jsxs("svg", { width: width, height: height, "aria-hidden": "true", onPointerMove: (e) => {
                    const b = e.currentTarget.getBoundingClientRect();
                    const a = Math.atan2(e.clientY - b.top - c.y, e.clientX - b.left - c.x) + Math.PI / 2;
                    setActive(((Math.round((a / (Math.PI * 2)) * n) % n) + n) % n);
                }, onPointerLeave: () => setActive(null), children: [[0.25, 0.5, 0.75, 1].map((f) => (_jsx("path", { d: ring(f), className: "nv-radar__ring" }, f))), data.map((d, i) => {
                        const end = at(i, max);
                        const lab = at(i, max * 1.16);
                        return (_jsxs("g", { "data-active": active === i || undefined, className: "nv-radar__spoke", children: [_jsx("line", { x1: c.x, y1: c.y, x2: end.x, y2: end.y }), _jsx("text", { x: lab.x, y: lab.y, dy: "0.32em", textAnchor: Math.abs(lab.x - c.x) < 4 ? "middle" : lab.x > c.x ? "start" : "end", className: "nv-chart__x", children: String(d[props.x]) })] }, i));
                    }), series.map((s, si) => {
                        const pts = data.map((d, i) => at(i, num(d[s.key])));
                        return (_jsxs("g", { children: [_jsx("path", { d: pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ") + " Z", fill: colorOf(s, si), fillOpacity: "0.14", stroke: colorOf(s, si), strokeWidth: "2", strokeLinejoin: "round" }), active !== null && _jsx("circle", { cx: pts[active].x, cy: pts[active].y, r: "4", fill: colorOf(s, si) })] }, s.key));
                    })] }));
            const tip = active !== null ? at(active, max * 0.5) : { x: 0, y: 0 };
            return { svg, tipX: tip.x, tipY: Math.max(PAD.top, tip.y - 40) };
        } }));
}
/** A ranked list with a bar behind each row: top pages, top products, top cities. Easier to read
 *  than a bar chart when the names are long. */
export function BarList({ items, title, valueLabel: valueLabelProp, format = (v) => v.toLocaleString(), showShare, className }) {
    const tr = useLabels();
    const valueLabel = valueLabelProp === undefined ? tr("Value") : valueLabelProp;
    const id = useId();
    const sorted = [...items].sort((a, b) => b.value - a.value);
    const max = Math.max(1, ...sorted.map((i) => i.value));
    const total = sorted.reduce((t, i) => t + i.value, 0) || 1;
    return (_jsxs("figure", { className: cx("nv-barlist", className), "aria-labelledby": `${id}-t`, children: [_jsxs("figcaption", { className: "nv-barlist__head", children: [_jsx("span", { id: `${id}-t`, children: title }), _jsx("span", { "aria-hidden": "true", children: valueLabel })] }), _jsx("ol", { className: "nv-barlist__list", children: sorted.map((item) => {
                    const text = `${format(item.value)}${showShare ? `, ${Math.round((item.value / total) * 100)}%` : ""}`;
                    const label = item.href ? _jsx("a", { href: item.href, children: item.label }) : item.label;
                    return (_jsxs("li", { style: { "--w": `${(item.value / max) * 100}%` }, children: [_jsx("span", { className: "nv-barlist__label", children: label }), _jsxs("span", { className: "nv-barlist__value", children: [_jsxs("span", { className: "nv-sr-only", children: [valueLabel, ": "] }), text] })] }, item.label));
                }) })] }));
}
/** How many people make it through each step, like visits, carts and orders, with the drop between
 *  steps spelled out. */
export function FunnelChart({ stages, title, description, hideCaption, format = (v) => v.toLocaleString(), className }) {
    const tr = useLabels();
    const id = useId();
    const first = stages[0]?.value || 1;
    return (_jsxs("figure", { className: cx("nv-funnel", className), "aria-labelledby": `${id}-t`, "aria-describedby": description ? `${id}-d` : undefined, children: [_jsxs("figcaption", { className: hideCaption ? "nv-sr-only" : "nv-chart__caption", children: [_jsx("span", { id: `${id}-t`, className: "nv-chart__title", children: title }), description && (_jsx("span", { id: `${id}-d`, className: "nv-chart__description", children: description }))] }), _jsx("ol", { className: "nv-funnel__stages", children: stages.map((s, i) => {
                    const prev = stages[i - 1];
                    const kept = prev ? (s.value / (prev.value || 1)) * 100 : 100;
                    return (_jsxs("li", { style: { "--w": `${Math.max(4, (s.value / first) * 100)}%`, "--i": i }, children: [_jsxs("div", { className: "nv-funnel__row", children: [_jsx("span", { className: "nv-funnel__label", children: s.label }), _jsx("span", { className: "nv-funnel__value", children: format(s.value) })] }), _jsx("div", { className: "nv-funnel__bar", "aria-hidden": "true", children: _jsx("span", {}) }), _jsx("span", { className: "nv-funnel__rate", children: prev ? tr("{percent}% of the step before", { percent: kept.toFixed(1) }) : tr("{percent}% start here", { percent: Math.round((s.value / first) * 100) }) })] }, s.label));
                }) })] }));
}
const iso = (d) => d.toISOString().slice(0, 10);
/** Activity per day across weeks, darker for busier days, like a contributions graph. Each cell
 *  says its date and count to screen readers, and the busiest day is named in the caption. */
export function Heatmap({ days, title, unit = "items", from, to, locale, className }) {
    const tr = useLabels();
    const id = useId();
    const map = new Map(days.map((d) => [d.date, d.value]));
    const dates = days.map((d) => d.date).sort();
    const start = new Date(`${from ?? dates[0]}T00:00:00Z`);
    const end = new Date(`${to ?? dates[dates.length - 1]}T00:00:00Z`);
    start.setUTCDate(start.getUTCDate() - start.getUTCDay()); // back to Sunday
    const weeks = [];
    for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
        if (d.getUTCDay() === 0)
            weeks.push([]);
        weeks[weeks.length - 1].push(new Date(d));
    }
    const max = Math.max(1, ...days.map((d) => d.value));
    const level = (v) => (v <= 0 ? 0 : Math.min(4, Math.ceil((v / max) * 4)));
    const total = days.reduce((t, d) => t + d.value, 0);
    const busiest = days.reduce((a, b) => (b.value > a.value ? b : a), days[0] ?? { date: "", value: 0 });
    const fmt = (d) => d.toLocaleDateString(locale, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
    const month = (d) => d.toLocaleDateString(locale, { month: "short", timeZone: "UTC" });
    return (_jsxs("figure", { className: cx("nv-heatmap", className), "aria-labelledby": `${id}-t`, "aria-describedby": `${id}-d`, children: [_jsxs("figcaption", { className: "nv-chart__caption", children: [_jsx("span", { id: `${id}-t`, className: "nv-chart__title", children: title }), _jsxs("span", { id: `${id}-d`, className: "nv-chart__description", children: [total.toLocaleString(), " ", unit, " ", tr("in total"), busiest.date && busiest.value > 0 && tr(". Busiest: {date}, with {count}.", { date: fmt(new Date(`${busiest.date}T00:00:00Z`)), count: busiest.value.toLocaleString() })] })] }), _jsxs("div", { className: "nv-heatmap__scroll", tabIndex: 0, role: "region", "aria-label": title, children: [_jsx("div", { className: "nv-heatmap__months", "aria-hidden": "true", style: { "--weeks": weeks.length }, children: weeks.map((w, i) => (_jsx("span", { children: w[0] && w[0].getUTCDate() <= 7 ? month(w[0]) : "" }, i))) }), _jsx("div", { className: "nv-heatmap__grid", style: { "--weeks": weeks.length }, children: weeks.flat().map((d) => {
                            const key = iso(d);
                            const v = map.get(key) ?? 0;
                            const out = d > end || (from !== undefined && key < from);
                            return (_jsx("span", { className: "nv-heatmap__cell", "data-level": out ? undefined : level(v), "data-out": out || undefined, style: { gridRow: d.getUTCDay() + 1 }, title: out ? undefined : `${fmt(d)}: ${v.toLocaleString()} ${unit}`, role: out ? undefined : "img", "aria-label": out ? undefined : `${fmt(d)}: ${v.toLocaleString()} ${unit}` }, key));
                        }) })] }), _jsxs("div", { className: "nv-heatmap__key", "aria-hidden": "true", children: [tr("Less"), [0, 1, 2, 3, 4].map((l) => (_jsx("span", { className: "nv-heatmap__cell", "data-level": l }, l))), tr("More")] })] }));
}
