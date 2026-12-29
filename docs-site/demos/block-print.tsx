"use client";

import { useState } from "react";
import { BlockPrint, Button, SegmentedControl } from "@amanthakur/neev";

export default function BlockPrintDemo() {
  const [tone, setTone] = useState<"print" | "quiet">("print");
  const [run, setRun] = useState(0);
  return (
    <div className="demo-stack demo-wide">
      <BlockPrint key={`${tone}-${run}`} columns={8} rows={3} tone={tone} stamp />
      <div className="demo-row">
        <SegmentedControl
          label="Tone"
          size="sm"
          value={tone}
          onValueChange={(v) => setTone(v as "print" | "quiet")}
          options={[
            { value: "print", label: "Print" },
            { value: "quiet", label: "Quiet" },
          ]}
        />
        <Button size="sm" icon="refresh" onClick={() => setRun(run + 1)}>
          Print it again
        </Button>
      </div>
    </div>
  );
}
