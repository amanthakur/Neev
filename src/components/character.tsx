"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { cx } from "../lib/cx.ts";
import { reducedMotion } from "../lib/motion.ts";
import { NeevCharacterArt, named, type NeevCharacterKind, type NeevMood } from "./brand.tsx";

const LOOK = { ahead: [0, 0], left: [-6, 0], right: [6, 0], up: [2, -6], down: [0, 6] } as const;

export type NeevCharacterProps = {
  kind?: NeevCharacterKind;
  mood?: NeevMood;
  /** thinking looks up; speaking opens and closes the door. Both stay still with reduced motion. */
  state?: "idle" | "thinking" | "speaking";
  /** Where the eyes point. "pointer" follows the mouse. */
  look?: keyof typeof LOOK | "pointer";
  /** Its height in pixels. */
  size?: number;
  /** A colour of your own for the body. */
  color?: string;
  /** Names it for screen readers. Leave it out when it is only there for warmth. */
  label?: string;
  className?: string;
};

/** One of Neev's four characters. Use one where a page needs a face: nothing here yet, all done, page
 *  not found, an agent that is talking. One on a page is enough. */
export function NeevCharacter({ kind = "round", mood = "calm", state = "idle", look = "ahead", size = 96, color, label, className }: NeevCharacterProps) {
  const el = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (look !== "pointer" || reducedMotion()) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const node = el.current;
        if (!node) return;
        const r = node.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height * 0.47);
        const far = Math.hypot(dx, dy) || 1;
        const reach = Math.min(7, far / 14);
        node.style.setProperty("--look-x", `${((dx / far) * reach).toFixed(2)}px`);
        node.style.setProperty("--look-y", `${((dy / far) * reach).toFixed(2)}px`);
      });
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
    };
  }, [look]);
  const [x, y] = look === "pointer" ? LOOK.ahead : state === "thinking" && look === "ahead" ? LOOK.up : LOOK[look];
  return (
    <svg
      ref={el}
      className={cx("nv-character", className)}
      width={size}
      height={size}
      viewBox="-79 -157 158 158"
      data-kind={kind}
      data-state={state}
      data-colored={color ? "" : undefined}
      focusable="false"
      style={{ "--look-x": `${x}px`, "--look-y": `${y}px`, ...(color ? { "--body": color, "--door": `color-mix(in oklab, ${color} 18%, white)` } : {}) } as CSSProperties}
      {...named(label && state !== "idle" ? `${label}, ${state}` : label)}
    >
      <NeevCharacterArt kind={kind} mood={mood} />
    </svg>
  );
}
