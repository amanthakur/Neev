"use client";

import { cloneElement, useEffect, useId, useRef, useState, type ReactElement, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { useIsoLayoutEffect, usePosition, type Align } from "../lib/hooks.ts";

export type TooltipProps = {
  /** Short hint text. Never the only copy of something important: touch screens cannot hover. */
  content: ReactNode;
  /** One focusable element, usually an icon button. */
  children: ReactElement<{ "aria-describedby"?: string }>;
  side?: "top" | "bottom";
  align?: Align;
  /** Milliseconds before it opens on hover. Keyboard focus opens it at once. */
  delay?: number;
  /** Set false when the tooltip repeats the control's own name, so screen readers don't say it twice. */
  describes?: boolean;
  className?: string;
};

/** A short hint on hover and keyboard focus. It describes the element it is attached to, so screen
 *  readers read it after the element's name. Escape hides it. */
export function Tooltip({ content, children, side = "top", align = "center", delay = 300, describes = true, className }: TooltipProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLSpanElement>(null);
  const tip = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const show = (wait: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(true), wait);
  };
  const hide = () => {
    clearTimeout(timer.current);
    setOpen(false);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useIsoLayoutEffect(() => {
    const el = tip.current;
    if (!el) return;
    if (open && !el.matches(":popover-open")) el.showPopover?.();
    if (!open && el.matches?.(":popover-open")) el.hidePopover?.();
  }, [open]);
  const pos = usePosition(open, anchor, tip, { side, align, offset: 8 });

  const described = [children.props["aria-describedby"], describes && id].filter(Boolean).join(" ") || undefined;
  return (
    <>
      <span
        ref={anchor}
        className="nv-tooltip-anchor"
        onPointerEnter={(e) => e.pointerType === "mouse" && show(delay)}
        onPointerLeave={hide}
        onFocus={() => show(0)}
        onBlur={hide}
      >
        {cloneElement(children, { "aria-describedby": described })}
      </span>
      <span
        ref={tip}
        id={id}
        role="tooltip"
        aria-hidden={describes ? undefined : true}
        popover="manual"
        hidden={!open}
        className={cx("nv-tooltip", className)}
        style={{ top: pos?.top ?? -9999, left: pos?.left ?? -9999 }}
      >
        {content}
      </span>
    </>
  );
}
