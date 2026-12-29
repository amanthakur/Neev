"use client";

import { useEffect, useState } from "react";
import { Button, WebSearch, type WebResult, type WebSearchQuery } from "@amanthakur/neev";

const RESULTS: WebResult[] = [
  { id: "a", title: "How to wash block printed fabric", url: "https://www.example.org/block-print-care", snippet: "Wash the first time on its own in cold water with a mild soap." },
  { id: "b", title: "Why indigo bleeds, and when it stops", url: "https://textiles.example.net/indigo", snippet: "Some loose dye washes out in the first few washes." },
  { id: "c", title: "Drying printed cotton in the shade", url: "https://craft.example.com/drying" },
];

export default function WebSearchDemo() {
  const [phase, setPhase] = useState(2);
  useEffect(() => {
    if (phase >= 2) return;
    const t = setTimeout(() => setPhase((p) => p + 1), 1500);
    return () => clearTimeout(t);
  }, [phase]);
  const queries: WebSearchQuery[] = [
    { id: "1", text: "caring for block printed cotton", status: phase > 0 ? "done" : "running" },
    ...(phase > 0 ? [{ id: "2", text: "indigo colour fastness", status: phase > 1 ? ("done" as const) : ("running" as const) }] : []),
  ];
  return (
    <div className="demo-wide demo-stack">
      <WebSearch queries={queries} results={phase > 0 ? RESULTS.slice(0, phase === 1 ? 1 : 3) : []} status={phase > 1 ? "done" : "searching"} />
      <Button size="sm" icon="refresh" onClick={() => setPhase(0)}>
        Search again
      </Button>
    </div>
  );
}
