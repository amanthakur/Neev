"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { Children, cloneElement, isValidElement, useSyncExternalStore, } from "react";
import { createPortal } from "react-dom";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { Icon } from "../lib/icons.js";
import { responsiveVars } from "../lib/responsive.js";
export const space = (v) => (v === undefined ? undefined : v === "0" ? "0" : `var(--nv-space-${v})`);
const radius = (v) => (v === undefined ? undefined : v === "0" ? "0" : `var(--nv-radius-${v})`);
const SURFACE = {
    default: "var(--nv-bg)",
    sunken: "var(--nv-surface-sunken)",
    raised: "var(--nv-surface-raised)",
    overlay: "var(--nv-surface-overlay)",
    neutral: "var(--nv-surface-2)",
    accent: "var(--nv-accent-soft)",
    success: "var(--nv-success-soft)",
    warning: "var(--nv-warning-soft)",
    danger: "var(--nv-danger-soft)",
    info: "var(--nv-info-soft)",
    inverse: "var(--nv-fill)",
};
/** The base of every layout: a plain element that takes Neev's spacing, surfaces, radius and
 *  shadows as props, so layouts never need one-off CSS. */
export function Box({ as: As = "div", padding, paddingInline, paddingBlock, background, shadow, radius: r, border, className, style, ...props }) {
    const autoShadow = shadow ?? (background === "raised" ? "raised" : background === "overlay" ? "overlay" : undefined);
    return (_jsx(As, { className: cx("nv-box", className), style: {
            padding: space(padding),
            paddingInline: space(paddingInline),
            paddingBlock: space(paddingBlock),
            background: background ? SURFACE[background] : undefined,
            color: background === "inverse" ? "var(--nv-fill-ink)" : undefined,
            boxShadow: autoShadow && autoShadow !== "none" ? `var(--nv-shadow-${autoShadow})` : undefined,
            borderRadius: radius(r),
            border: border ? "var(--nv-border-thin) solid var(--nv-line)" : undefined,
            ...style,
        }, ...props }));
}
const ALIGN = { start: "flex-start", center: "center", end: "flex-end", stretch: "stretch", baseline: "baseline" };
const JUSTIFY = { start: "flex-start", center: "center", end: "flex-end", between: "space-between", around: "space-around", evenly: "space-evenly" };
/** Puts children in a column with even space between them. */
export function Stack({ as: As = "div", gap, align, justify, grow, className, style, ...props }) {
    return (_jsx(As, { className: cx("nv-stack", className), style: { gap: space(gap), alignItems: align && ALIGN[align], justifyContent: justify && JUSTIFY[justify], flexGrow: grow ? 1 : undefined, ...style }, ...props }));
}
/** Puts children in a row, optionally wrapping, with even space between them. */
export function Inline({ as: As = "div", gap, rowGap, align = "center", justify, wrap, separator, grow, className, style, children, ...props }) {
    const items = separator
        ? Children.toArray(children).flatMap((child, i) => i === 0
            ? [child]
            : [
                _jsx("span", { className: "nv-inline__sep", "aria-hidden": "true", children: separator }, `sep-${i}`),
                child,
            ])
        : children;
    return (_jsx(As, { className: cx("nv-inline", className), style: {
            columnGap: space(gap),
            rowGap: space(rowGap ?? gap),
            alignItems: ALIGN[align],
            justifyContent: justify && JUSTIFY[justify],
            flexWrap: wrap ? "wrap" : undefined,
            flexGrow: grow ? 1 : undefined,
            ...style,
        }, ...props, children: items }));
}
/** The full flexbox, for layouts Stack and Inline don't cover. `direction` can change per screen size. */
export function Flex({ as: As = "div", direction, gap, rowGap, columnGap, align, justify, wrap, className, style, ...props }) {
    return (_jsx(As, { className: cx("nv-flex", className), style: {
            ...responsiveVars("nv-dir", direction, (v) => v),
            gap: space(gap),
            rowGap: space(rowGap),
            columnGap: space(columnGap),
            alignItems: align && ALIGN[align],
            justifyContent: justify && JUSTIFY[justify],
            flexWrap: wrap ? "wrap" : undefined,
            ...style,
        }, ...props }));
}
/** A CSS grid with Neev's spacing. Columns can change at each breakpoint without media queries. */
export function Grid({ as: As = "div", columns = 12, gap, rowGap, columnGap, align, className, style, ...props }) {
    return (_jsx(As, { className: cx("nv-grid", className), style: {
            ...responsiveVars("nv-cols", columns, (v) => (typeof v === "number" ? `repeat(${v}, minmax(0, 1fr))` : v)),
            gap: space(gap),
            rowGap: space(rowGap),
            columnGap: space(columnGap),
            alignItems: align,
            ...style,
        }, ...props }));
}
/** A cell that spans several columns of a Grid. */
export function GridItem({ as: As = "div", span, start, className, style, ...props }) {
    return (_jsx(As, { className: cx("nv-grid__item", className), style: { ...responsiveVars("nv-span", span, (v) => (v === "full" ? "1 / -1" : `span ${v} / span ${v}`)), gridColumnStart: start, ...style }, ...props }));
}
/** Lets content reach past its container's padding, like a full-width image inside a padded card. */
export function Bleed({ as: As = "div", inline, block, all, className, style, ...props }) {
    const neg = (v) => (v ? `var(--nv-space-neg-${v})` : undefined);
    return _jsx(As, { className: cx("nv-bleed", className), style: { margin: neg(all), marginInline: neg(inline), marginBlock: neg(block), ...style }, ...props });
}
/** Body text on Neev's type scale. Defaults to a <span>; pass `as="p"` for a paragraph. */
export function Text({ as: As = "span", size = "md", weight, tone, align, maxLines, mono, tabular, className, style, ...props }) {
    return (_jsx(As, { className: cx("nv-text", className), "data-size": size, "data-tone": tone && tone !== "default" ? tone : undefined, "data-clamp": maxLines ? "" : undefined, style: {
            fontWeight: weight ? `var(--nv-weight-${weight})` : undefined,
            textAlign: align,
            fontFamily: mono ? "var(--nv-font-mono)" : undefined,
            fontVariantNumeric: tabular ? "tabular-nums" : undefined,
            WebkitLineClamp: maxLines,
            ...style,
        }, ...props }));
}
const HEADING_TAG = { "2xl": "h1", xl: "h1", lg: "h2", md: "h3", sm: "h4", xs: "h5", "2xs": "h6" };
/** A heading. `size` sets the look; the tag follows the size unless you set `as`. Keep levels in
 *  order on the page: one h1, and never skip a level. */
export function Heading({ size, as, tone, maxLines, className, style, ...props }) {
    const As = as ?? HEADING_TAG[size];
    return (_jsx(As, { className: cx("nv-heading", className), "data-size": size, "data-tone": tone && tone !== "default" ? tone : undefined, "data-clamp": maxLines ? "" : undefined, style: { WebkitLineClamp: maxLines, ...style }, ...props }));
}
/** A big number in a dashboard, with figures that line up. */
export function MetricText({ as: As = "span", size = "md", tone, className, ...props }) {
    return _jsx(As, { className: cx("nv-metric", className), "data-size": size, "data-tone": tone && tone !== "default" ? tone : undefined, ...props });
}
/** A button with no look of its own, for building custom clickable things: rows, cards, tiles.
 *  It brings the focus ring and hover and pressed surfaces. */
export function Pressable({ background = "transparent", padding, radius: r = "sm", type = "button", className, style, ...props }) {
    return _jsx("button", { type: type, className: cx("nv-pressable", className), "data-surface": background, style: { padding: space(padding), borderRadius: radius(r), ...style }, ...props });
}
/** A text link. Links go somewhere; use a Button for actions. */
export function Link({ appearance = "default", external, className, children, target, rel, ...props }) {
    const tr = useLabels();
    return (_jsxs("a", { className: cx("nv-link", className), "data-appearance": appearance, target: external ? "_blank" : target, rel: external ? "noreferrer noopener" : rel, ...props, children: [children, external && (_jsxs(_Fragment, { children: [_jsx("span", { className: "nv-sr-only", children: tr(", opens in a new tab") }), _jsx(Icon, { name: "arrow-up-right" })] }))] }));
}
/* ---------- FocusRing ---------- */
/** Gives any focusable child Neev's focus ring. `inset` draws it inside, for things that touch the
 *  edge of a scroll area. */
export function FocusRing({ children, inset }) {
    if (!isValidElement(children))
        return children;
    return cloneElement(children, { className: cx(children.props.className, "nv-focus-ring", inset && "nv-focus-ring--inset") });
}
/* ---------- VisuallyHidden ---------- */
/** Text for screen readers only, like a label for an icon or extra context for a link. */
export function VisuallyHidden({ as: As = "span", className, ...props }) {
    return _jsx(As, { className: cx("nv-sr-only", className), ...props });
}
/* ---------- Portal ---------- */
const noop = () => () => { };
/** Renders children at the end of <body> (or into `container`), above the rest of the page.
 *  Nothing renders on the server; it appears after the first render in the browser. */
export function Portal({ children, container }) {
    const mounted = useSyncExternalStore(noop, () => true, () => false);
    return mounted ? createPortal(children, container ?? document.body) : null;
}
/* ---------- Show and Hide ---------- */
/** Shows children only from a breakpoint up, or only below one. Done in CSS, so there is no flash
 *  or layout jump on load. */
export function Show({ above, below, children, as: As = "div", className }) {
    return (_jsx(As, { className: cx("nv-show", className), "data-above": above, "data-below": below, children: children }));
}
/** The opposite of Show: hides children from a breakpoint up, or below one. */
export function Hide({ above, below, children, as: As = "div", className }) {
    return (_jsx(As, { className: cx("nv-hide", className), "data-above": above, "data-below": below, children: children }));
}
