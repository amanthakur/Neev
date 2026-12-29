"use client";

import { useState } from "react";
import { AgentCreator, type AgentProfile } from "@amanthakur/neev";

export default function AgentCreatorDemo() {
  const [agent, setAgent] = useState<AgentProfile>({
    name: "Ira",
    label: "Researcher",
    description: "Finds sources and checks facts before the team writes.",
    shape: "round",
    expression: "curious",
    color: "own",
    language: "auto",
    voice: "system",
    speed: 1,
    notify: true,
  });
  return (
    <div className="demo-wide">
      <AgentCreator agent={agent} onChange={setAgent} />
    </div>
  );
}
