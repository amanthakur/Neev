/** Neev's breakpoints, in pixels. Each one starts a range: `md` means 900px and wider. */
export declare const breakpoints: {
    readonly sm: 640;
    readonly md: 900;
    readonly lg: 1200;
    readonly xl: 1440;
};
export type Breakpoint = keyof typeof breakpoints;
/** A value per screen size. `base` applies from 0px; each larger key takes over from its breakpoint. */
export type Responsive<T> = T | {
    base?: T;
    sm?: T;
    md?: T;
    lg?: T;
    xl?: T;
};
export declare const breakpointOrder: readonly ["base", "sm", "md", "lg", "xl"];
/** The media query for "this breakpoint and wider". */
export declare const mediaAbove: (bp: Breakpoint) => string;
/** The media query for "narrower than this breakpoint". */
export declare const mediaBelow: (bp: Breakpoint) => string;
/** True while the media query matches. On the server and in the first render it is `false`,
 *  so the page hydrates without mismatch, then updates. */
export declare function useMediaQuery(query: string): boolean;
/** The largest breakpoint the window has reached: "base", "sm", "md", "lg" or "xl". */
export declare function useBreakpoint(): (typeof breakpointOrder)[number];
/** Turns a responsive value into CSS custom properties named `--{name}-base`, `--{name}-sm`…,
 *  which the primitives' CSS reads at each breakpoint. */
export declare function responsiveVars<T>(name: string, value: Responsive<T> | undefined, map: (v: T) => string): Record<string, string>;
