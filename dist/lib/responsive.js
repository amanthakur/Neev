"use client";
import { useSyncExternalStore } from "react";
/** Neev's breakpoints, in pixels. Each one starts a range: `md` means 900px and wider. */
export const breakpoints = { sm: 640, md: 900, lg: 1200, xl: 1440 };
export const breakpointOrder = ["base", "sm", "md", "lg", "xl"];
/** The media query for "this breakpoint and wider". */
export const mediaAbove = (bp) => `(min-width: ${breakpoints[bp]}px)`;
/** The media query for "narrower than this breakpoint". */
export const mediaBelow = (bp) => `(max-width: ${breakpoints[bp] - 0.02}px)`;
/** True while the media query matches. On the server and in the first render it is `false`,
 *  so the page hydrates without mismatch, then updates. */
export function useMediaQuery(query) {
    return useSyncExternalStore((notify) => {
        const mq = window.matchMedia(query);
        mq.addEventListener("change", notify);
        return () => mq.removeEventListener("change", notify);
    }, () => window.matchMedia(query).matches, () => false);
}
/** The largest breakpoint the window has reached: "base", "sm", "md", "lg" or "xl". */
export function useBreakpoint() {
    const sm = useMediaQuery(mediaAbove("sm"));
    const md = useMediaQuery(mediaAbove("md"));
    const lg = useMediaQuery(mediaAbove("lg"));
    const xl = useMediaQuery(mediaAbove("xl"));
    return xl ? "xl" : lg ? "lg" : md ? "md" : sm ? "sm" : "base";
}
/** Turns a responsive value into CSS custom properties named `--{name}-base`, `--{name}-sm`…,
 *  which the primitives' CSS reads at each breakpoint. */
export function responsiveVars(name, value, map) {
    if (value === undefined)
        return {};
    const obj = typeof value === "object" && value !== null && !Array.isArray(value) ? value : { base: value };
    const out = {};
    for (const key of breakpointOrder) {
        const v = obj[key];
        if (v !== undefined)
            out[`--${name}-${key}`] = map(v);
    }
    return out;
}
