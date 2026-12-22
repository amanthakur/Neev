"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { Icon } from "../lib/icons.tsx";
import { BLOCKS, type BlockPrintMotif } from "../components/block-print.tsx";
import { formatDuration } from "./duration.ts";

const ORDER: BlockPrintMotif[] = ["arch", "petal", "cup", "steps"];

/** Four small printing blocks that stamp in one after another while work goes on. Decoration only:
 *  the words beside it carry the meaning. */
export function WorkMark({ progress, className }: { /** From 0 to 1. Fills the blocks to match, instead of repeating. */ progress?: number; className?: string }) {
  const filled = progress === undefined ? undefined : Math.round(Math.min(1, Math.max(0, progress)) * ORDER.length);
  return (
    <span className={cx("nv-work-mark", className)} data-known={filled !== undefined || undefined} aria-hidden="true">
      {ORDER.map((m, i) => (
        <svg key={m} viewBox="0 0 100 100" style={{ "--i": i } as CSSProperties} data-on={(filled !== undefined && i < filled) || undefined}>
          <path d={BLOCKS[m].a} />
        </svg>
      ))}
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
  /** Finished. The blocks become a tick; say what was done in `children`. */
  done?: boolean;
  className?: string;
};

/** Says what the AI is doing now. The blocks print in turn while it works, and rest when it stops. */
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
