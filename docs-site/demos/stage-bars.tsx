"use client";

import { StageBars } from "@amanthakur/neev";

export default function StageBarsDemo() {
  return (
    <div className="demo-wide">
      <StageBars
        title="Wholesale deals by stage"
        description="Most deals are still leads; 12 are waiting on a proposal."
        unit="deals"
        stages={[
          { label: "Lead", value: 34 },
          { label: "Sample sent", value: 18 },
          { label: "Proposal", value: 12 },
          { label: "Won", value: 9, color: "var(--nv-success)" },
          { label: "Lost", value: 5, color: "var(--nv-ink-3)" },
        ]}
      />
    </div>
  );
}
