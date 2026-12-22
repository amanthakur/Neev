"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { Icon } from "../lib/icons.tsx";
import { formatDuration } from "./duration.ts";

const ARCH = "M3 14.25V8a5 5 0 0 1 10 0v6.25";

/** Neev's doorway as a thin line. While work goes on, a stroke travels over it; when you know how far
 *  it has got, the stroke fills to match. Decoration only: the words beside it carry the meaning. */
export function WorkMark({ progress, className }: { /** From 0 to 1. */ progress?: number; className?: string }) {
  const known = progress !== undefined;
  return (
    <svg className={cx("nv-work-mark", className)} viewBox="0 0 16 16" data-known={known || undefined} aria-hidden="true" focusable="false">
      <path className="nv-work-mark__track" d={ARCH} />
      <path className="nv-work-mark__line" d={ARCH} pathLength={100} style={known ? ({ "--p": Math.min(1, Math.max(0, progress)) * 100 } as CSSProperties) : undefined} />
    </svg>
  );
}

export type StepState = "pending" | "running" | "done" | "error" | "skipped" | "waiting";

/** The mark in front of a step, the same everywhere agents report: a tick for done, a dot with a soft
 *  ring for now, a small circle for later. Say the state in words too, for screen readers. */
export function StepMark({ status, progress, className }: { status: StepState; /** How far the running step has got, from 0 to 1. */ progress?: number; className?: string }) {
  // A step that finishes while people watch draws its tick. One that was already done just shows it.
  const [first] = useState(status);
  return (
    <span className={cx("nv-step-mark", className)} data-live={status !== first || undefined} data-status={status} aria-hidden="true">
      {status === "done" && <Icon name="check" />}
      {status === "error" && <Icon name="alert-circle" />}
      {status === "skipped" && <Icon name="minus" />}
      {status === "running" && progress !== undefined ? (
        <svg viewBox="0 0 20 20" className="nv-step-mark__ring">
          <circle cx="10" cy="10" r="7" />
          <circle cx="10" cy="10" r="7" pathLength={100} strokeDasharray={`${Math.max(0, Math.min(1, progress)) * 100} 100`} />
        </svg>
      ) : (
        (status === "running" || status === "waiting" || status === "pending") && <i />
      )}
    </span>
  );
}

export type WorkIndicatorProps = {
  /** What is happening, in plain words: “Reading 3 contracts”. Not “Processing”. */
  children: ReactNode;
  /** How far it has got, from 0 to 1, when you know. */
  progress?: number;
  /** When it began, as Date.now(). Shows how long it has taken. */
  startedAt?: number;
  /** Finished. The arch becomes a tick; say what was done in `children`. */
  done?: boolean;
  className?: string;
};

/** Says what the AI is doing now. A stroke travels over the arch while it works, and becomes a tick when it is done. */
export function WorkIndicator({ children, progress, startedAt, done = false, className }: WorkIndicatorProps) {
  const [now, setNow] = useState(() => Date.now());
  const timing = startedAt !== undefined && !done;
  useEffect(() => {
    if (!timing) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [timing]);
  return (
    <div className={cx("nv-work", className)}>
      {done ? <Icon name="check" /> : <WorkMark progress={progress} />}
      <span role="status">{children}</span>
      {timing && (
        <span className="nv-work__time" aria-hidden="true">
          {formatDuration(Math.max(0, Math.round((now - startedAt) / 1000)))}
        </span>
      )}
    </div>
  );
}
