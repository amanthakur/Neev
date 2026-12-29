"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useId } from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { Icon } from "../lib/icons.js";
const pctText = (p) => `${p >= 0 ? "+" : "−"}${Math.abs(p).toFixed(2)}%`;
const tone = (p) => (p >= 0 ? "up" : "down");
const color = (i) => `var(--nv-chart-${(i % 5) + 1})`;
/** A ticker's letters in a tile. Neev draws no company logos; pass your licensed logo as `logo`. */
export function TickerMark({ symbol, logo, size = "md" }) {
    return (_jsx("span", { className: "nv-ticker", "data-size": size, "aria-hidden": "true", children: logo ? _jsx("img", { src: logo, alt: "" }) : symbol.slice(0, 4) }));
}
function path(values, w, h, min, max) {
    const span = max - min || 1;
    return values.map((v, i) => `${i ? "L" : "M"}${((i / Math.max(1, values.length - 1)) * w).toFixed(1)},${(h - ((v - min) / span) * h).toFixed(1)}`).join("");
}
function MiniSpark({ values, up }) {
    if (values.length < 2)
        return null;
    return (_jsx("svg", { className: "nv-mini-spark", viewBox: "0 0 64 24", preserveAspectRatio: "none", "aria-hidden": "true", "data-tone": up ? "up" : "down", children: _jsx("path", { d: path(values, 64, 22, Math.min(...values), Math.max(...values)), className: "nv-draw", vectorEffect: "non-scaling-stroke", transform: "translate(0 1)" }) }));
}
/* ---------- Compare ---------- */
const listNames = (n, tr) => (n.length < 2 ? n.join("") : tr("{names} and {last}", { names: n.slice(0, -1).join(", "), last: n[n.length - 1] }));
/** Two or more shares on one chart, as % change from the same start, so different prices compare
 *  fairly. Each line also reads as text: “Apple +12.40% this year”. */
export function StockCompareCard({ series, period, from, to, source, className }) {
    const tr = useLabels();
    const id = useId();
    const changes = series.map((s) => s.values.map((v) => ((v - s.values[0]) / s.values[0]) * 100));
    const all = changes.flat();
    const min = Math.min(0, ...all);
    const max = Math.max(0, ...all);
    const zero = 100 - ((0 - min) / (max - min || 1)) * 100;
    const ends = changes.map((c) => c[c.length - 1] ?? 0);
    const best = ends.indexOf(Math.max(...ends));
    return (_jsxs("article", { className: cx("nv-answer", "nv-compare", className), "aria-labelledby": `${id}-t`, children: [_jsxs("header", { children: [_jsxs("p", { id: `${id}-t`, className: "nv-compare__title", children: [listNames(series.map((s) => s.name), tr), ", ", period] }), _jsxs("p", { className: "nv-compare__lead", children: [series[best]?.name, " ", tr("did best,"), " ", pctText(ends[best] ?? 0), "."] })] }), _jsx("ul", { className: "nv-compare__legend", children: series.map((s, i) => (_jsxs("li", { children: [_jsx("span", { className: "nv-compare__swatch", style: { background: s.color ?? color(i) }, "aria-hidden": "true" }), _jsx(TickerMark, { symbol: s.symbol, size: "sm" }), _jsx("span", { className: "nv-compare__name", children: s.name }), _jsx("span", { className: "nv-change", "data-tone": tone(ends[i]), children: pctText(ends[i]) })] }, s.symbol))) }), _jsxs("div", { className: "nv-compare__plot", children: [_jsxs("svg", { viewBox: "0 0 300 100", preserveAspectRatio: "none", "aria-hidden": "true", children: [_jsx("line", { x1: "0", x2: "300", y1: zero, y2: zero, className: "nv-compare__zero", vectorEffect: "non-scaling-stroke" }), changes.map((c, i) => (_jsx("path", { d: path(c, 300, 100, min, max), className: "nv-draw", stroke: series[i].color ?? color(i), vectorEffect: "non-scaling-stroke", style: { "--d": `${i * 0.15}s` } }, series[i].symbol)))] }), (from || to) && (_jsxs("div", { className: "nv-compare__axis", "aria-hidden": "true", children: [_jsx("span", { children: from }), _jsx("span", { children: to })] }))] }), source && _jsx("footer", { className: "nv-answer__foot", children: source })] }));
}
/** The shares someone follows: price, today's change and the day's line. */
export function Watchlist({ items, title: titleProp, currency = "USD", locale, onSelect, source, className }) {
    const tr = useLabels();
    const title = titleProp === undefined ? tr("Watchlist") : titleProp;
    const id = useId();
    const money = (n) => n.toLocaleString(locale, { style: "currency", currency, maximumFractionDigits: 2 });
    const up = items.filter((i) => i.change >= 0).length;
    return (_jsxs("article", { className: cx("nv-answer", "nv-watch", className), "aria-labelledby": `${id}-t`, children: [_jsxs("header", { className: "nv-watch__head", children: [_jsx("p", { id: `${id}-t`, className: "nv-compare__title", children: title }), _jsxs("p", { className: "nv-watch__sum", children: [up, " ", tr("up,"), " ", items.length - up, " ", tr("down today")] })] }), _jsx("ul", { className: "nv-watch__list", children: items.map((it) => {
                    const row = (_jsxs(_Fragment, { children: [_jsx(TickerMark, { symbol: it.symbol, logo: it.logo }), _jsxs("span", { className: "nv-watch__who", children: [_jsx("strong", { children: it.symbol }), _jsx("span", { children: it.name })] }), it.spark && _jsx(MiniSpark, { values: it.spark, up: it.change >= 0 }), _jsxs("span", { className: "nv-watch__price", children: [money(it.price), _jsx("span", { className: "nv-change", "data-tone": tone(it.change), children: pctText(it.change) })] })] }));
                    return (_jsx("li", { children: onSelect ? (_jsx("button", { type: "button", className: "nv-watch__row", onClick: () => onSelect(it.symbol), children: row })) : (_jsx("div", { className: "nv-watch__row", children: row })) }, it.symbol));
                }) }), source && _jsx("footer", { className: "nv-answer__foot", children: source })] }));
}
/** How the market closed: the main indices, the biggest moves and one line on why. */
export function MarketSummary({ title, indices, movers, note, locale, source, className }) {
    const tr = useLabels();
    const id = useId();
    return (_jsxs("article", { className: cx("nv-answer", "nv-market", className), "aria-labelledby": `${id}-t`, children: [_jsx("p", { id: `${id}-t`, className: "nv-compare__title", children: title }), _jsx("ul", { className: "nv-market__indices", children: indices.map((x) => (_jsxs("li", { children: [_jsx("span", { className: "nv-market__name", children: x.name }), _jsx("span", { className: "nv-market__value", children: x.value.toLocaleString(locale, { maximumFractionDigits: 2 }) }), _jsxs("span", { className: "nv-change", "data-tone": tone(x.change), children: [_jsx(Icon, { name: x.change >= 0 ? "trending-up" : "trending-down" }), pctText(x.change)] }), x.spark && _jsx(MiniSpark, { values: x.spark, up: x.change >= 0 })] }, x.name))) }), note && _jsx("p", { className: "nv-market__note", children: note }), movers && movers.length > 0 && (_jsxs("div", { className: "nv-market__movers", children: [_jsx("p", { className: "nv-market__sub", children: tr("Biggest moves") }), _jsx("ul", { children: [...movers]
                            .sort((a, b) => Math.abs(b.change) - Math.abs(a.change))
                            .map((m) => (_jsxs("li", { children: [_jsx(TickerMark, { symbol: m.symbol, size: "sm" }), _jsxs("span", { className: "nv-watch__who", children: [_jsx("strong", { children: m.symbol }), _jsx("span", { children: m.name })] }), _jsx("span", { className: "nv-change", "data-tone": tone(m.change), children: pctText(m.change) })] }, m.symbol))) })] })), source && _jsx("footer", { className: "nv-answer__foot", children: source })] }));
}
