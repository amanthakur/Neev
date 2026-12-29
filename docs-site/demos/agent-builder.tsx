"use client";

import { useState } from "react";
import { AgentBuilder, toast, type AgentConfig } from "@amanthakur/neev";

export default function AgentBuilderDemo() {
  const [value, setValue] = useState<AgentConfig>({ name: "Stock helper", description: "Keeps an eye on stock", instructions: "", model: "fast", tools: ["stock"], starters: ["What’s running low?"] });
  return (
    <div className="demo-wide">
      <AgentBuilder
        value={value}
        onChange={setValue}
        onSave={() => toast.success(`${value.name} saved`)}
        models={[{ id: "fast", label: "Neev Fast" }, { id: "deep", label: "Neev Thorough" }]}
        tools={[
          { id: "stock", label: "Read stock", description: "See what’s in stock and what’s low", icon: "box" },
          { id: "web", label: "Search the web", description: "Look things up and cite pages", icon: "globe" },
          { id: "email", label: "Draft emails", description: "Write drafts. It never sends them", icon: "mail" },
        ]}
      />
    </div>
  );
}
