"use client";

import {
  Children,
  cloneElement,
  isValidElement,
  useSyncExternalStore,
  type ComponentProps,
  type CSSProperties,
  type ElementType,
  type ReactElement,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { Icon } from "../lib/icons.tsx";
import { responsiveVars, type Breakpoint, type Responsive } from "../lib/responsive.ts";

/* ---------- Shared types ---------- */

/** A step on Neev's spacing scale, 0 to 80px. */
export type Space = "0" | "3xs" | "2xs" | "xs" | "s" | "m" | "l" | "xl" | "2xl" | "3xl" | "4xl" | "5xl" | "6xl" | "7xl";
export type NegativeSpace = "3xs" | "2xs" | "xs" | "s" | "m" | "l" | "xl" | "2xl" | "3xl";
export type Radius = "0" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "pill" | "tile";
/** Where a surface sits: sunken wells, the default page, raised cards, overlays that float. Tones
 *  are tinted backgrounds for messages. */
export type Surface =
  | "default"
  | "sunken"
  | "raised"
  | "overlay"
  | "neutral"
  | "accent"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "inverse";
export type Tone = "default" | "muted" | "accent" | "success" | "warning" | "danger" | "info" | "inverse" | "disabled";

export const space = (v: Space | undefined) => (v === undefined ? undefined : v === "0" ? "0" : `var(--nv-space-${v})`);
const radius = (v: Radius | undefined) => (v === undefined ? undefined : v === "0" ? "0" : `var(--nv-radius-${v})`);
const SURFACE: Record<Surface, string> = {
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

type Polymorphic<P> = P & { as?: ElementType; children?: ReactNode; className?: string; style?: CSSProperties } & Omit<
    ComponentProps<"div">,
    keyof P | "as"
  >;

/* ---------- Box ---------- */

export type BoxProps = Polymorphic<{
  padding?: Space;
  paddingInline?: Space;
  paddingBlock?: Space;
  background?: Surface;
  /** Raised and overlay surfaces get their matching shadow automatically. */
  shadow?: "none" | "raised" | "overlay";
  radius?: Radius;
  /** A hairline border in the line colour. */
  border?: boolean;
}>;

/** The base of every layout: a plain element that takes Neev's spacing, surfaces, radius and
 *  shadows as props, so layouts never need one-off CSS. */
export function Box({ as: As = "div", padding, paddingInline, paddingBlock, background, shadow, radius: r, border, className, style, ...props }: BoxProps) {
  const autoShadow = shadow ?? (background === "raised" ? "raised" : background === "overlay" ? "overlay" : undefined);
  return (
    <As
      className={cx("nv-box", className)}
      style={{
        padding: space(padding),
        paddingInline: space(paddingInline),
        paddingBlock: space(paddingBlock),
        background: background ? SURFACE[background] : undefined,
        color: background === "inverse" ? "var(--nv-fill-ink)" : undefined,
        boxShadow: autoShadow && autoShadow !== "none" ? `var(--nv-shadow-${autoShadow})` : undefined,
        borderRadius: radius(r),
        border: border ? "var(--nv-border-thin) solid var(--nv-line)" : undefined,
        ...style,
      }}
      {...props}
    />
  );
}

/* ---------- Stack, Inline, Flex ---------- */

type AlignItems = "start" | "center" | "end" | "stretch" | "baseline";
type Justify = "start" | "center" | "end" | "between" | "around" | "evenly";
const ALIGN: Record<AlignItems, string> = { start: "flex-start", center: "center", end: "flex-end", stretch: "stretch", baseline: "baseline" };
const JUSTIFY: Record<Justify, string> = { start: "flex-start", center: "center", end: "flex-end", between: "space-between", around: "space-around", evenly: "space-evenly" };

export type StackProps = Polymorphic<{ gap?: Space; align?: AlignItems; justify?: Justify; grow?: boolean }>;

/** Puts children in a column with even space between them. */
export function Stack({ as: As = "div", gap, align, justify, grow, className, style, ...props }: StackProps) {
  return (
    <As
      className={cx("nv-stack", className)}
      style={{ gap: space(gap), alignItems: align && ALIGN[align], justifyContent: justify && JUSTIFY[justify], flexGrow: grow ? 1 : undefined, ...style }}
      {...props}
    />
  );
}

export type InlineProps = Polymorphic<{
  gap?: Space;
  /** Space between rows when it wraps. Defaults to `gap`. */
  rowGap?: Space;
  align?: AlignItems;
  justify?: Justify;
  wrap?: boolean;
  /** Placed between each pair of children, like "·" or a divider. Hidden from screen readers. */
  separator?: ReactNode;
  grow?: boolean;
}>;

/** Puts children in a row, optionally wrapping, with even space between them. */
export function Inline({ as: As = "div", gap, rowGap, align = "center", justify, wrap, separator, grow, className, style, children, ...props }: InlineProps) {
  const items = separator
    ? Children.toArray(children).flatMap((child, i) =>
        i === 0
          ? [child]
          : [
              <span key={`sep-${i}`} className="nv-inline__sep" aria-hidden="true">
                {separator}
              </span>,
              child,
            ],
      )
    : children;
  return (
    <As
      className={cx("nv-inline", className)}
      style={{
        columnGap: space(gap),
        rowGap: space(rowGap ?? gap),
        alignItems: ALIGN[align],
        justifyContent: justify && JUSTIFY[justify],
        flexWrap: wrap ? "wrap" : undefined,
        flexGrow: grow ? 1 : undefined,
        ...style,
      }}
      {...props}
    >
      {items}
    </As>
  );
}

export type FlexProps = Polymorphic<{
  direction?: Responsive<"row" | "column" | "row-reverse" | "column-reverse">;
  gap?: Space;
  rowGap?: Space;
  columnGap?: Space;
  align?: AlignItems;
  justify?: Justify;
  wrap?: boolean;
}>;

/** The full flexbox, for layouts Stack and Inline don't cover. `direction` can change per screen size. */
export function Flex({ as: As = "div", direction, gap, rowGap, columnGap, align, justify, wrap, className, style, ...props }: FlexProps) {
  return (
    <As
      className={cx("nv-flex", className)}
      style={{
        ...responsiveVars("nv-dir", direction, (v) => v),
        gap: space(gap),
        rowGap: space(rowGap),
        columnGap: space(columnGap),
        alignItems: align && ALIGN[align],
        justifyContent: justify && JUSTIFY[justify],
        flexWrap: wrap ? "wrap" : undefined,
        ...style,
      }}
      {...props}
    />
  );
}

/* ---------- Grid ---------- */

export type GridProps = Polymorphic<{
  /** Equal columns, or a CSS track list like "200px 1fr". Can change per screen size:
   *  `{ base: 1, md: 2, lg: 4 }`. */
  columns?: Responsive<number | string>;
  gap?: Space;
  rowGap?: Space;
  columnGap?: Space;
  align?: "start" | "center" | "end" | "stretch";
}>;

/** A CSS grid with Neev's spacing. Columns can change at each breakpoint without media queries. */
export function Grid({ as: As = "div", columns = 12, gap, rowGap, columnGap, align, className, style, ...props }: GridProps) {
  return (
    <As
      className={cx("nv-grid", className)}
      style={{
        ...responsiveVars("nv-cols", columns, (v) => (typeof v === "number" ? `repeat(${v}, minmax(0, 1fr))` : v)),
        gap: space(gap),
        rowGap: space(rowGap),
        columnGap: space(columnGap),
        alignItems: align,
        ...style,
      }}
      {...props}
    />
  );
}

export type GridItemProps = Polymorphic<{
  /** How many columns it spans, per screen size. "full" spans the whole row. */
  span?: Responsive<number | "full">;
  start?: number;
}>;

/** A cell that spans several columns of a Grid. */
export function GridItem({ as: As = "div", span, start, className, style, ...props }: GridItemProps) {
  return (
    <As
      className={cx("nv-grid__item", className)}
      style={{ ...responsiveVars("nv-span", span, (v) => (v === "full" ? "1 / -1" : `span ${v} / span ${v}`)), gridColumnStart: start, ...style }}
      {...props}
    />
  );
}

/* ---------- Bleed ---------- */

export type BleedProps = Polymorphic<{ inline?: NegativeSpace; block?: NegativeSpace; all?: NegativeSpace }>;

/** Lets content reach past its container's padding, like a full-width image inside a padded card. */
export function Bleed({ as: As = "div", inline, block, all, className, style, ...props }: BleedProps) {
  const neg = (v?: NegativeSpace) => (v ? `var(--nv-space-neg-${v})` : undefined);
  return <As className={cx("nv-bleed", className)} style={{ margin: neg(all), marginInline: neg(inline), marginBlock: neg(block), ...style }} {...props} />;
}

/* ---------- Text ---------- */

export type TextProps = Polymorphic<{
  size?: "sm" | "md" | "lg";
  weight?: "regular" | "medium" | "semibold" | "bold";
  tone?: Tone;
  align?: "start" | "center" | "end";
  /** Cuts the text after this many lines with an ellipsis. Keep the full text reachable elsewhere. */
  maxLines?: number;
  mono?: boolean;
  /** Numbers of equal width, so columns line up. */
  tabular?: boolean;
}>;

/** Body text on Neev's type scale. Defaults to a <span>; pass `as="p"` for a paragraph. */
export function Text({ as: As = "span", size = "md", weight, tone, align, maxLines, mono, tabular, className, style, ...props }: TextProps) {
  return (
    <As
      className={cx("nv-text", className)}
      data-size={size}
      data-tone={tone && tone !== "default" ? tone : undefined}
      data-clamp={maxLines ? "" : undefined}
      style={{
        fontWeight: weight ? `var(--nv-weight-${weight})` : undefined,
        textAlign: align,
        fontFamily: mono ? "var(--nv-font-mono)" : undefined,
        fontVariantNumeric: tabular ? "tabular-nums" : undefined,
        WebkitLineClamp: maxLines,
        ...style,
      }}
      {...props}
    />
  );
}

/* ---------- Heading ---------- */

export type HeadingSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
const HEADING_TAG: Record<HeadingSize, "h1" | "h2" | "h3" | "h4" | "h5" | "h6"> = { "2xl": "h1", xl: "h1", lg: "h2", md: "h3", sm: "h4", xs: "h5", "2xs": "h6" };

export type HeadingProps = Polymorphic<{ size: HeadingSize; tone?: Tone; maxLines?: number }>;

/** A heading. `size` sets the look; the tag follows the size unless you set `as`. Keep levels in
 *  order on the page: one h1, and never skip a level. */
export function Heading({ size, as, tone, maxLines, className, style, ...props }: HeadingProps) {
  const As = as ?? HEADING_TAG[size];
  return (
    <As
      className={cx("nv-heading", className)}
      data-size={size}
      data-tone={tone && tone !== "default" ? tone : undefined}
      data-clamp={maxLines ? "" : undefined}
      style={{ WebkitLineClamp: maxLines, ...style }}
      {...props}
    />
  );
}

/* ---------- MetricText ---------- */

export type MetricTextProps = Polymorphic<{ size?: "sm" | "md" | "lg" | "xl"; tone?: Tone }>;

/** A big number in a dashboard, with figures that line up. */
export function MetricText({ as: As = "span", size = "md", tone, className, ...props }: MetricTextProps) {
  return <As className={cx("nv-metric", className)} data-size={size} data-tone={tone && tone !== "default" ? tone : undefined} {...props} />;
}

/* ---------- Pressable ---------- */

export type PressableProps = ComponentProps<"button"> & {
  background?: "transparent" | "default" | "raised" | "overlay";
  padding?: Space;
  radius?: Radius;
};

/** A button with no look of its own, for building custom clickable things: rows, cards, tiles.
 *  It brings the focus ring and hover and pressed surfaces. */
export function Pressable({ background = "transparent", padding, radius: r = "sm", type = "button", className, style, ...props }: PressableProps) {
  return <button type={type} className={cx("nv-pressable", className)} data-surface={background} style={{ padding: space(padding), borderRadius: radius(r), ...style }} {...props} />;
}

/* ---------- Link ---------- */

export type LinkProps = ComponentProps<"a"> & {
  /** "subtle" is for links in dense UI that should not stand out until hovered. */
  appearance?: "default" | "subtle" | "inverse";
  /** Opens in a new tab, shows an arrow, and tells screen readers. */
  external?: boolean;
};

/** A text link. Links go somewhere; use a Button for actions. */
export function Link({ appearance = "default", external, className, children, target, rel, ...props }: LinkProps) {
  const tr = useLabels();
  return (
    <a
      className={cx("nv-link", className)}
      data-appearance={appearance}
      target={external ? "_blank" : target}
      rel={external ? "noreferrer noopener" : rel}
      {...props}
    >
      {children}
      {external && (
        <>
          <span className="nv-sr-only">{tr(", opens in a new tab")}</span>
          <Icon name="arrow-up-right" />
        </>
      )}
    </a>
  );
}

/* ---------- FocusRing ---------- */

/** Gives any focusable child Neev's focus ring. `inset` draws it inside, for things that touch the
 *  edge of a scroll area. */
export function FocusRing({ children, inset }: { children: ReactElement<{ className?: string }>; inset?: boolean }) {
  if (!isValidElement(children)) return children;
  return cloneElement(children, { className: cx(children.props.className, "nv-focus-ring", inset && "nv-focus-ring--inset") });
}

/* ---------- VisuallyHidden ---------- */

/** Text for screen readers only, like a label for an icon or extra context for a link. */
export function VisuallyHidden({ as: As = "span", className, ...props }: Polymorphic<object>) {
  return <As className={cx("nv-sr-only", className)} {...props} />;
}

/* ---------- Portal ---------- */

const noop = () => () => {};

/** Renders children at the end of <body> (or into `container`), above the rest of the page.
 *  Nothing renders on the server; it appears after the first render in the browser. */
export function Portal({ children, container }: { children: ReactNode; container?: Element | null }) {
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  return mounted ? createPortal(children, container ?? document.body) : null;
}

/* ---------- Show and Hide ---------- */

/** Shows children only from a breakpoint up, or only below one. Done in CSS, so there is no flash
 *  or layout jump on load. */
export function Show({ above, below, children, as: As = "div", className }: { above?: Breakpoint; below?: Breakpoint; children: ReactNode; as?: ElementType; className?: string }) {
  return (
    <As className={cx("nv-show", className)} data-above={above} data-below={below}>
      {children}
    </As>
  );
}

/** The opposite of Show: hides children from a breakpoint up, or below one. */
export function Hide({ above, below, children, as: As = "div", className }: { above?: Breakpoint; below?: Breakpoint; children: ReactNode; as?: ElementType; className?: string }) {
  return (
    <As className={cx("nv-hide", className)} data-above={above} data-below={below}>
      {children}
    </As>
  );
}
