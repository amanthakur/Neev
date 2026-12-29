"use client";

import { useEffect, useState } from "react";
import { AgentProgress, Button, toast, type AgentProgressStep } from "@amanthakur/neev";

const LABELS = ["Collect December orders", "Work out refunds", "Compare with November", "Write the summary"];

export default function AgentProgressDemo() {
  const [at, setAt] = useState(1);
  const [stopped, setStopped] = useState(false);
  const [start, setStart] = useState(() => Date.now());
  useEffect(() => {
    if (stopped || at > LABELS.length) return;
    const t = setTimeout(() => setAt((n) => n + 1), 1600);
    return () => clearTimeout(t);
  }, [at, stopped]);
  const steps: AgentProgressStep[] = LABELS.map((label, i) => ({
    id: String(i),
    label,
    status: i + 1 < at ? "done" : i + 1 === at ? (stopped ? "skipped" : "running") : stopped ? "skipped" : "pending",
    detail: i === 0 && at > 1 ? "1,204 orders" : stopped && i + 1 === at ? "Stopped" : undefined,
  }));
  return (
    <div className="demo-wide demo-stack">
      <AgentProgress
        title="Preparing the December report"
        steps={steps}
        startedAt={start}
        onStop={() => setStopped(true)}
        actions={
          <Button size="sm" variant="primary" onClick={() => toast("Report opened")}>
            Open report
          </Button>
        }
      />
      <Button
        size="sm"
        icon="refresh"
        onClick={() => {
          setStart(Date.now());
          setStopped(false);
          setAt(1);
        }}
      >
        Run again
      </Button>
    </div>
  );
}
