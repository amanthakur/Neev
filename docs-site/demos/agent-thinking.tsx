"use client";

import { useState } from "react";
import { AgentThinking } from "neev";

export default function AgentThinkingDemo() {
  const [start] = useState(() => Date.now());
  return (
    <div className="demo-stack">
      <AgentThinking variant="wave" startedAt={start} />
      <AgentThinking variant="orbit" label="Reading 3 files" startedAt={start} tone="accent" />
      <AgentThinking variant="sparkles" label="Writing" showTimer={false} />
      <AgentThinking variant="loop" label="Checking sources" shimmer={false} startedAt={start} />
    </div>
  );
}
