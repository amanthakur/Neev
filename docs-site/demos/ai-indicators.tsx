"use client";

import { AgentSteps, AiLabel, AiMark, AiStatus, Reasoning } from "@amanthakur/neev";

export default function AiIndicatorsDemo() {
  return (
    <div className="demo-stack">
      <div className="demo-row">
        <AiMark size="sm" />
        <AiMark />
        <AiMark size="lg" />
        <p>
          Product description <AiLabel />
        </p>
      </div>
      <AiStatus>Reading 12 customer reviews</AiStatus>
      <Reasoning durationMs={4100}>Most reviews mention colour. Three mention that the dye bled in the first wash, so the care note needs to say that.</Reasoning>
      <AgentSteps
        steps={[
          { id: "1", label: "Read 12 reviews", status: "done" },
          { id: "2", label: "Found 3 mentions of colour bleeding", status: "done", detail: "Orders #1012, #1020, #1031" },
          { id: "3", label: "Rewriting the care note", status: "running" },
        ]}
      />
    </div>
  );
}
