"use client";

// Motion helpers: a spring you can interrupt, and FLIP (first, last, invert, play) for moving things
// smoothly to a new place. Both stop moving when people ask for reduced motion.
import { useEffect, useMemo, useRef } from "react";
import { useIsoLayoutEffect } from "./hooks.ts";

/** Whether this person asked for less motion, right now. */
export const reducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;

/* ---------- Spring ---------- */

export type SpringOptions = {
  /** How strongly it pulls toward the target. Higher is snappier. */
  stiffness?: number;
  /** How quickly it calms down. Around 2 × √stiffness stops without bouncing. */
  damping?: number;
  mass?: number;
  /** Called every frame with the new value. Write styles here, not in React state. */
  onUpdate?: (value: number) => void;
  /** Called when it comes to rest. */
  onRest?: (value: number) => void;
};

export type SpringController = {
  /** Spring to a target, optionally starting with a speed in units per second (from a throw). */
  to: (target: number, velocity?: number) => void;
  /** Jump to a value with no motion, and stop. */
  set: (value: number) => void;
  /** Stop where it is, now. People can always interrupt motion. */
  stop: () => void;
  get: () => number;
  velocity: () => number;
  isMoving: () => boolean;
};

/** A physical spring that keeps its speed when you change its target mid-flight, so a throw or a
 *  grab feels continuous. Writes through onUpdate, so it never re-renders. */
export function useSpring(initial: number, options: SpringOptions = {}): SpringController {
  const opts = useRef(options);
  useIsoLayoutEffect(() => {
    opts.current = options;
  });
  const s = useRef({ x: initial, v: 0, target: initial, raf: 0, last: 0 });

  const controller = useMemo<SpringController>(() => {
    const emit = () => opts.current.onUpdate?.(s.current.x);
    const tick = (t: number) => {
      const st = s.current;
      const { stiffness = 380, damping = 36, mass = 1 } = opts.current;
      // Small fixed steps keep it stable even when a frame is late.
      let dt = Math.min(0.064, (t - st.last) / 1000 || 1 / 60);
      st.last = t;
      while (dt > 0) {
        const h = Math.min(dt, 1 / 240);
        const a = (-stiffness * (st.x - st.target) - damping * st.v) / mass;
        st.v += a * h;
        st.x += st.v * h;
        dt -= h;
      }
      if (Math.abs(st.v) < 0.5 && Math.abs(st.x - st.target) < 0.5) {
        st.x = st.target;
        st.v = 0;
        st.raf = 0;
        emit();
        opts.current.onRest?.(st.x);
        return;
      }
      emit();
      st.raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(s.current.raf);
      s.current.raf = 0;
      s.current.v = 0;
    };
    return {
      to(target, velocity) {
        const st = s.current;
        st.target = target;
        if (velocity !== undefined) st.v = velocity;
        if (reducedMotion()) {
          stop();
          st.x = target;
          emit();
          opts.current.onRest?.(target);
          return;
        }
        if (!st.raf) {
          st.last = performance.now();
          st.raf = requestAnimationFrame(tick);
        }
      },
      set(value) {
        stop();
        s.current.x = value;
        s.current.target = value;
        emit();
      },
      stop,
      get: () => s.current.x,
      velocity: () => s.current.v,
      isMoving: () => s.current.raf !== 0,
    };
  }, []);

  useEffect(() => () => cancelAnimationFrame(s.current.raf), []);
  return controller;
}

/* ---------- FLIP ---------- */

export type FlipOptions = { duration?: number; easing?: string; scale?: boolean };

/** Move an element smoothly from where it was (`from`, measured before a change) to where it is
 *  now. Returns the animation, or null when there's nothing to do or motion is reduced. */
export function flip(el: Element, from: DOMRect, { duration = 400, easing = "cubic-bezier(0.77, 0, 0.175, 1)", scale = true }: FlipOptions = {}) {
  if (reducedMotion() || typeof el.animate !== "function") return null;
  const to = el.getBoundingClientRect();
  const dx = from.left - to.left;
  const dy = from.top - to.top;
  const sx = scale && to.width ? from.width / to.width : 1;
  const sy = scale && to.height ? from.height / to.height : 1;
  if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && Math.abs(sx - 1) < 0.01 && Math.abs(sy - 1) < 0.01) return null;
  return el.animate(
    [
      { transformOrigin: "top left", transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
      { transformOrigin: "top left", transform: "none" },
    ],
    { duration, easing },
  );
}

/** Children of the container with a data-flip-key glide to their new places whenever the list
 *  re-renders: after sorting, filtering, adding or removing. */
export function useFlipList<T extends HTMLElement>(options: FlipOptions = {}) {
  const ref = useRef<T>(null);
  const rects = useRef(new Map<string, DOMRect>());
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const next = new Map<string, DOMRect>();
    el.querySelectorAll<HTMLElement>("[data-flip-key]").forEach((child) => {
      const key = child.dataset.flipKey!;
      const before = rects.current.get(key);
      if (before) flip(child, before, { ...options, scale: false });
      next.set(key, child.getBoundingClientRect());
    });
    rects.current = next;
  });
  return ref;
}

/* ---------- Height ---------- */

/** Something that opens, closes or changes size moves to its new height instead of jumping. Pass what
 *  changes it, like `open`. It starts from wherever it is, so people can change their mind midway. */
export function useHeightMotion<T extends HTMLElement>(change: unknown) {
  const ref = useRef<T>(null);
  const last = useRef<number | undefined>(undefined);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      last.current = el.offsetHeight;
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const from = last.current;
    const to = el.offsetHeight;
    last.current = to;
    if (from === undefined || Math.abs(from - to) < 2 || reducedMotion() || typeof el.animate !== "function") return;
    el.animate(
      [
        { height: `${from}px`, overflow: "clip", boxSizing: "border-box" },
        { height: `${to}px`, overflow: "clip", boxSizing: "border-box" },
      ],
      { duration: Math.min(380, 180 + Math.abs(to - from) * 0.6), easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
    );
  }, [change]);
  return ref;
}

/* ---------- Slide ---------- */

/** Measures the chosen child so one mark can slide to it. Sets --nv-slide-x and --nv-slide-w. */
export function useSlide<T extends HTMLElement>(change: unknown, chosen = '[aria-pressed="true"], [aria-checked="true"]') {
  const ref = useRef<T>(null);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const on = el.querySelector<HTMLElement>(chosen);
      if (!on || !on.offsetWidth) return el.removeAttribute("data-slide");
      el.style.setProperty("--nv-slide-x", `${on.offsetLeft}px`);
      el.style.setProperty("--nv-slide-w", `${on.offsetWidth}px`);
      el.setAttribute("data-slide", "");
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [change, chosen]);
  return ref;
}
