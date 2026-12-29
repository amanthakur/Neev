import { useEffect, type RefObject } from "react";
export declare const useIsoLayoutEffect: typeof useEffect;
/** State that a parent can control with `value` + `onChange`, or leave to the component with `defaultValue`. */
export declare function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (value: T) => void): readonly [T, (next: T) => void];
/** True when the person asked for less motion. */
export declare function useReducedMotion(): boolean;
/** True where the text runs from right to left. */
export declare const isRtl: (el: Element) => boolean;
/** The key that was pressed, with left and right swapped where the text runs from right to left. So
 *  ArrowRight always means forward and ArrowLeft back. */
export declare const arrowKey: (e: {
    key: string;
    currentTarget: Element;
}) => string;
export type Side = "top" | "bottom";
export type Align = "start" | "center" | "end";
/** Places a floating element (menu, tooltip) next to its anchor with fixed positioning, flipping
 *  to the other side when there is no room, and keeping it inside the window. */
export declare function usePosition(open: boolean, anchor: RefObject<HTMLElement | null>, floating: RefObject<HTMLElement | null>, { side, align, offset }?: {
    side?: Side;
    align?: Align;
    offset?: number;
}): {
    top: number;
    left: number;
    side: Side;
} | null;
/** Calls `onOutside` for a pointer press outside every given element. */
export declare function useOutsidePress(open: boolean, refs: RefObject<HTMLElement | null>[], onOutside: () => void): void;
/** Opens `floating` in the browser's top layer (it needs `popover="manual"`) while `open` is true,
 *  then places it next to `anchor`. Returns the style to spread on the floating element. */
export declare function useFloating(open: boolean, anchor: RefObject<HTMLElement | null>, floating: RefObject<HTMLElement | null>, options?: {
    side?: Side;
    align?: Align;
    offset?: number;
}): {
    top: number;
    left: number;
    side: Side;
};
/** For a button that says it worked: `const [saved, markSaved] = useDone()`, then
 *  `<Button done={saved && "Saved"}>`. It goes back on its own. */
export declare function useDone(ms?: number): readonly [boolean, () => void];
