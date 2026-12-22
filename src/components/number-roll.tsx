"use client";

import { useState } from "react";
import { cx } from "../lib/cx.ts";

const amount = (s: string) => Number(s.replace(/[^\d.-]/g, ""));

/** Text that rolls to its next value: only the figures that changed move, up when it grew and down
 *  when it fell. Plain text until the first change. Screen readers get the whole value at once. */
export function NumberRoll({ value, className }: { value: string; className?: string }) {
  const [now, setNow] = useState(value);
  const [from, setFrom] = useState<string | null>(null);
  if (now !== value) {
    setFrom(now);
    setNow(value);
  }
  if (from === null) return <span className={className}>{value}</span>;
  const chars = [...value];
  const old = [...from].reverse();
  return (
    <span className={cx("nv-roll", className)} data-dir={amount(value) < amount(from) ? "down" : "up"}>
      <span className="nv-sr-only">{value}</span>
      <span aria-hidden="true">
        {chars.map((c, i) => {
          // Counted from the end, so the units stay the units when a figure gains a digit.
          const place = chars.length - 1 - i;
          return (
            <span key={`${place}-${c}`} className="nv-roll__c" data-new={old[place] !== c || undefined} style={{ animationDelay: `${Math.min(place, 8) * 18}ms` }}>
              {c}
            </span>
          );
        })}
      </span>
    </span>
  );
}
