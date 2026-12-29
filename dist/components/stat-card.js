import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { curve } from "../lib/curve.js";
import { cx } from "../lib/cx.js";
import { LabelWords } from "../lib/labels.js";
import { Icon } from "../lib/icons.js";
import { FeaturedIcon } from "./featured-icon.js";
import { Skeleton } from "./feedback.js";
import { NumberRoll } from "./number-roll.js";
function Sparkline({ points }) {
    if (points.length < 2)
        return null;
    const min = Math.min(...points);
    const span = Math.max(...points) - min || 1;
    const d = curve(points.map((p, i) => [(i / (points.length - 1)) * 100, 28 - ((p - min) / span) * 24]));
    return (_jsxs("svg", { className: "nv-stat__spark", viewBox: "0 0 100 30", preserveAspectRatio: "none", "aria-hidden": "true", children: [_jsx("path", { className: "nv-stat__spark-area", d: `${d} L100 30 L0 30 Z` }), _jsx("path", { d: d, vectorEffect: "non-scaling-stroke" })] }));
}
/** One number that matters, how it changed, and whether that change is good. The direction is also
 *  said in words, so it never depends on colour or the arrow alone. */
export function StatCard({ label, value, change, changeLabel, goodWhen = "up", icon, featured, actions, footer, trend, loading = false, highlight = false, plain, size = "md", note, className, ...props }) {
    const dir = change === undefined || change === 0 ? "flat" : change > 0 ? "up" : "down";
    const tone = dir === "flat" ? "neutral" : dir === goodWhen ? "good" : "bad";
    const amount = change === undefined ? "" : `${Math.abs(change).toLocaleString("en", { maximumFractionDigits: 1 })}%`;
    return (_jsxs("div", { className: cx("nv-stat", highlight && "nv-highlight", className), "data-theme": highlight ? "dark" : undefined, "data-plain": plain || undefined, "data-size": size === "hero" ? "hero" : undefined, "aria-busy": loading || undefined, ...props, children: [featured && icon && (_jsxs("div", { className: "nv-stat__head", children: [_jsx(FeaturedIcon, { icon: icon, appearance: "tile", size: "md" }), actions && _jsx("div", { className: "nv-stat__actions", children: actions })] })), _jsxs("div", { className: "nv-stat__top", children: [_jsx("p", { className: "nv-stat__label", children: label }), !featured && icon && !actions && _jsx(Icon, { name: icon }), !featured && actions && _jsx("div", { className: "nv-stat__actions", children: actions })] }), loading ? (_jsxs(_Fragment, { children: [_jsx(Skeleton, { style: { height: "2rem", width: "8rem" } }), _jsx(Skeleton, { style: { height: "1rem", width: "10rem" } })] })) : (_jsxs(_Fragment, { children: [_jsx("p", { className: "nv-stat__value", children: typeof value === "string" ? _jsx(NumberRoll, { value: value }) : value }), note && _jsx("p", { className: "nv-stat__note", children: note }), !note && change !== undefined && (_jsxs("p", { className: "nv-stat__change", children: [_jsxs("span", { className: "nv-stat__delta", "data-tone": tone, children: [_jsx(Icon, { name: dir === "up" ? "arrow-up-right" : dir === "down" ? "arrow-down-right" : "arrow-right" }), _jsx("span", { className: "nv-sr-only", children: dir === "flat" ? _jsx(LabelWords, { text: "No change" }) : dir === "up" ? _jsx(LabelWords, { text: "Up" }) : _jsx(LabelWords, { text: "Down" }) }), dir !== "flat" && amount] }), _jsx("span", { children: changeLabel ?? _jsx(LabelWords, { text: "vs last period" }) })] })), trend && _jsx(Sparkline, { points: trend })] })), footer && _jsx("div", { className: "nv-stat__footer", children: footer })] }));
}
/** A row of plain figures with even columns. Give it StatCards with `plain`. */
export function StatRow({ className, ...props }) {
    return _jsx("section", { className: cx("nv-stat-row", className), ...props });
}
