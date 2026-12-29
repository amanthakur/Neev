"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";

export const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** State that a parent can control with `value` + `onChange`, or leave to the component with `defaultValue`. */
export function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (value: T) => void) {
  const [inner, setInner] = useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : inner;
  const set = useCallback(
    (next: T) => {
      if (!controlled) setInner(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [current, set] as const;
}

/** True when the person asked for less motion. */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

/** True where the text runs from right to left. */
export const isRtl = (el: Element) => getComputedStyle(el).direction === "rtl";

/** The key that was pressed, with left and right swapped where the text runs from right to left. So
 *  ArrowRight always means forward and ArrowLeft back. */
export const arrowKey = (e: { key: string; currentTarget: Element }) =>
  e.key === "ArrowRight" || e.key === "ArrowLeft" ? ((e.key === "ArrowRight") !== isRtl(e.currentTarget) ? "ArrowRight" : "ArrowLeft") : e.key;

export type Side = "top" | "bottom";
export type Align = "start" | "center" | "end";

/** Places a floating element (menu, tooltip) next to its anchor with fixed positioning, flipping
 *  to the other side when there is no room, and keeping it inside the window. */
export function usePosition(
  open: boolean,
  anchor: RefObject<HTMLElement | null>,
  floating: RefObject<HTMLElement | null>,
  { side = "bottom", align = "start", offset = 6 }: { side?: Side; align?: Align; offset?: number } = {},
) {
  const [placed, setPlaced] = useState<{ top: number; left: number; side: Side } | null>(null);
  const frame = useRef(0);

  useIsoLayoutEffect(() => {
    if (!open) {
      setPlaced(null);
      return;
    }
    const place = () => {
      const a = anchor.current?.getBoundingClientRect();
      const f = floating.current;
      if (!a || !f) return;
      const w = f.offsetWidth;
      const h = f.offsetHeight;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      let s = side;
      if (s === "bottom" && a.bottom + offset + h > vh && a.top - offset - h > 0) s = "top";
      if (s === "top" && a.top - offset - h < 0 && a.bottom + offset + h < vh) s = "bottom";
      const top = s === "bottom" ? a.bottom + offset : a.top - offset - h;
      const from = align === "center" || !isRtl(anchor.current!) ? align : align === "start" ? "end" : "start";
      let left = from === "start" ? a.left : from === "end" ? a.right - w : a.left + a.width / 2 - w / 2;
      left = Math.max(8, Math.min(left, vw - w - 8));
      setPlaced({ top: Math.round(top), left: Math.round(left), side: s });
    };
    place();
    const schedule = () => {
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(place);
    };
    window.addEventListener("resize", schedule);
    window.addEventListener("scroll", schedule, true);
    return () => {
      cancelAnimationFrame(frame.current);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule, true);
    };
  }, [open, side, align, offset]);

  return placed;
}

/** Calls `onOutside` for a pointer press outside every given element. */
export function useOutsidePress(open: boolean, refs: RefObject<HTMLElement | null>[], onOutside: () => void) {
  const handler = useRef(onOutside);
  useIsoLayoutEffect(() => {
    handler.current = onOutside;
  });
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (refs.every((r) => !r.current?.contains(e.target as Node))) handler.current();
    };
    document.addEventListener("pointerdown", onDown, true);
    return () => document.removeEventListener("pointerdown", onDown, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
}

/** Opens `floating` in the browser's top layer (it needs `popover="manual"`) while `open` is true,
 *  then places it next to `anchor`. Returns the style to spread on the floating element. */
export function useFloating(
  open: boolean,
  anchor: RefObject<HTMLElement | null>,
  floating: RefObject<HTMLElement | null>,
  options?: { side?: Side; align?: Align; offset?: number },
) {
  // Show before measuring, so the position uses the real size.
  useIsoLayoutEffect(() => {
    const el = floating.current;
    if (!el) return;
    if (open) {
      if (!el.matches(":popover-open")) el.showPopover?.();
    } else if (el.matches?.(":popover-open")) {
      el.hidePopover?.();
    }
  }, [open]);
  const pos = usePosition(open, anchor, floating, options);
  return { top: pos?.top ?? -9999, left: pos?.left ?? -9999, side: pos?.side ?? "bottom" };
}

/** For a button that says it worked: `const [saved, markSaved] = useDone()`, then
 *  `<Button done={saved && "Saved"}>`. It goes back on its own. */
export function useDone(ms = 1600) {
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const mark = useCallback(() => {
    setDone(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setDone(false), ms);
  }, [ms]);
  return [done, mark] as const;
}
