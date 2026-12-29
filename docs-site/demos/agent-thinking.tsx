"use client";

import { useState } from "react";
import { AgentThinking } from "@amanthakur/neev";

export default function AgentThinkingDemo() {
  const [start] = useState(() => Date.now());
  return (
    <div className="demo-stack">
      <AgentThinking label="Reading 3 files" startedAt={start} />
      <AgentThinking label="Writing the summary" showTimer={false} />
    </div>
  );
}
