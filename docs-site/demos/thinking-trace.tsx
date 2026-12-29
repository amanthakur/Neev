"use client";

import { useEffect, useState } from "react";
import { Button, ThinkingTrace, type ThinkingStep } from "@amanthakur/neev";

const ALL: Omit<ThinkingStep, "status">[] = [
  { id: "1", title: "Working out what the question needs", detail: "December revenue, orders and refunds, compared with November." },
  { id: "2", title: "Choosing where to look", detail: "The orders table first, then refunds." },
  { id: "3", title: "Checking the numbers add up", detail: "Channel totals match the overall total." },
];

export default function ThinkingTraceDemo() {
  const [shown, setShown] = useState(ALL.length);
  const [start, setStart] = useState<number>();
  useEffect(() => {
    if (shown >= ALL.length) return;
    const t = setTimeout(() => setShown((n) => n + 1), 1400);
    return () => clearTimeout(t);
  }, [shown]);
  const streaming = shown < ALL.length;
  const steps = ALL.slice(0, Math.max(1, shown)).map((s, i) => ({ ...s, status: streaming && i === shown - 1 ? ("running" as const) : ("done" as const) }));
  return (
    <div className="demo-stack">
      <ThinkingTrace steps={steps} streaming={streaming} startedAt={start} durationMs={streaming ? undefined : 4200} />
      <Button
        size="sm"
        icon="refresh"
        onClick={() => {
          setStart(Date.now());
          setShown(1);
        }}
      >
        Play again
      </Button>
    </div>
  );
}
