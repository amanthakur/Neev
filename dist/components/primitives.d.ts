import { type ComponentProps, type CSSProperties, type ElementType, type ReactElement, type ReactNode } from "react";
import { type Breakpoint, type Responsive } from "../lib/responsive.ts";
/** A step on Neev's spacing scale, 0 to 80px. */
export type Space = "0" | "3xs" | "2xs" | "xs" | "s" | "m" | "l" | "xl" | "2xl" | "3xl" | "4xl" | "5xl" | "6xl" | "7xl";
export type NegativeSpace = "3xs" | "2xs" | "xs" | "s" | "m" | "l" | "xl" | "2xl" | "3xl";
export type Radius = "0" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "pill" | "tile";
/** Where a surface sits: sunken wells, the default page, raised cards, overlays that float. Tones
 *  are tinted backgrounds for messages. */
export type Surface = "default" | "sunken" | "raised" | "overlay" | "neutral" | "accent" | "success" | "warning" | "danger" | "info" | "inverse";
export type Tone = "default" | "muted" | "accent" | "success" | "warning" | "danger" | "info" | "inverse" | "disabled";
export declare const space: (v: Space | undefined) => string | undefined;
type Polymorphic<P> = P & {
    as?: ElementType;
    children?: ReactNode;
    className?: string;
    style?: CSSProperties;
} & Omit<ComponentProps<"div">, keyof P | "as">;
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
export declare function Box({ as: As, padding, paddingInline, paddingBlock, background, shadow, radius: r, border, className, style, ...props }: BoxProps): import("react").JSX.Element;
type AlignItems = "start" | "center" | "end" | "stretch" | "baseline";
type Justify = "start" | "center" | "end" | "between" | "around" | "evenly";
export type StackProps = Polymorphic<{
    gap?: Space;
    align?: AlignItems;
    justify?: Justify;
    grow?: boolean;
}>;
/** Puts children in a column with even space between them. */
export declare function Stack({ as: As, gap, align, justify, grow, className, style, ...props }: StackProps): import("react").JSX.Element;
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
export declare function Inline({ as: As, gap, rowGap, align, justify, wrap, separator, grow, className, style, children, ...props }: InlineProps): import("react").JSX.Element;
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
export declare function Flex({ as: As, direction, gap, rowGap, columnGap, align, justify, wrap, className, style, ...props }: FlexProps): import("react").JSX.Element;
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
export declare function Grid({ as: As, columns, gap, rowGap, columnGap, align, className, style, ...props }: GridProps): import("react").JSX.Element;
export type GridItemProps = Polymorphic<{
    /** How many columns it spans, per screen size. "full" spans the whole row. */
    span?: Responsive<number | "full">;
    start?: number;
}>;
/** A cell that spans several columns of a Grid. */
export declare function GridItem({ as: As, span, start, className, style, ...props }: GridItemProps): import("react").JSX.Element;
export type BleedProps = Polymorphic<{
    inline?: NegativeSpace;
    block?: NegativeSpace;
    all?: NegativeSpace;
}>;
/** Lets content reach past its container's padding, like a full-width image inside a padded card. */
export declare function Bleed({ as: As, inline, block, all, className, style, ...props }: BleedProps): import("react").JSX.Element;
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
export declare function Text({ as: As, size, weight, tone, align, maxLines, mono, tabular, className, style, ...props }: TextProps): import("react").JSX.Element;
export type HeadingSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
export type HeadingProps = Polymorphic<{
    size: HeadingSize;
    tone?: Tone;
    maxLines?: number;
}>;
/** A heading. `size` sets the look; the tag follows the size unless you set `as`. Keep levels in
 *  order on the page: one h1, and never skip a level. */
export declare function Heading({ size, as, tone, maxLines, className, style, ...props }: HeadingProps): import("react").JSX.Element;
export type MetricTextProps = Polymorphic<{
    size?: "sm" | "md" | "lg";
    tone?: Tone;
}>;
/** A big number in a dashboard: mono, bold, with figures that line up. */
export declare function MetricText({ as: As, size, tone, className, ...props }: MetricTextProps): import("react").JSX.Element;
export type PressableProps = ComponentProps<"button"> & {
    background?: "transparent" | "default" | "raised" | "overlay";
    padding?: Space;
    radius?: Radius;
};
/** A button with no look of its own, for building custom clickable things: rows, cards, tiles.
 *  It brings the focus ring and hover and pressed surfaces. */
export declare function Pressable({ background, padding, radius: r, type, className, style, ...props }: PressableProps): import("react").JSX.Element;
export type LinkProps = ComponentProps<"a"> & {
    /** "subtle" is for links in dense UI that should not stand out until hovered. */
    appearance?: "default" | "subtle" | "inverse";
    /** Opens in a new tab, shows an arrow, and tells screen readers. */
    external?: boolean;
};
/** A text link. Links go somewhere; use a Button for actions. */
export declare function Link({ appearance, external, className, children, target, rel, ...props }: LinkProps): import("react").JSX.Element;
/** Gives any focusable child Neev's focus ring. `inset` draws it inside, for things that touch the
 *  edge of a scroll area. */
export declare function FocusRing({ children, inset }: {
    children: ReactElement<{
        className?: string;
    }>;
    inset?: boolean;
}): ReactElement<{
    className?: string;
}, string | import("react").JSXElementConstructor<any>>;
/** Text for screen readers only, like a label for an icon or extra context for a link. */
export declare function VisuallyHidden({ as: As, className, ...props }: Polymorphic<object>): import("react").JSX.Element;
/** Renders children at the end of <body> (or into `container`), above the rest of the page.
 *  Nothing renders on the server; it appears after the first render in the browser. */
export declare function Portal({ children, container }: {
    children: ReactNode;
    container?: Element | null;
}): import("react").ReactPortal | null;
/** Shows children only from a breakpoint up, or only below one. Done in CSS, so there is no flash
 *  or layout jump on load. */
export declare function Show({ above, below, children, as: As, className }: {
    above?: Breakpoint;
    below?: Breakpoint;
    children: ReactNode;
    as?: ElementType;
    className?: string;
}): import("react").JSX.Element;
/** The opposite of Show: hides children from a breakpoint up, or below one. */
export declare function Hide({ above, below, children, as: As, className }: {
    above?: Breakpoint;
    below?: Breakpoint;
    children: ReactNode;
    as?: ElementType;
    className?: string;
}): import("react").JSX.Element;
export {};
