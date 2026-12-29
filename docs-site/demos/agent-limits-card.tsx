"use client";

import { AgentLimitsCard } from "@amanthakur/neev";

export default function AgentLimitsCardDemo() {
  return (
    <div className="demo-wide">
      <AgentLimitsCard
        defaultExpanded
        context={{
          max: 1_000_000,
          segments: [
            { label: "Instructions", tokens: 18_000 },
            { label: "Tools", tokens: 42_000 },
            { label: "Files", tokens: 310_000 },
            { label: "Conversation", tokens: 246_000 },
            { label: "Two more tools", tokens: 9_000, deferred: true },
          ],
          groups: [
            { label: "Files", items: [{ label: "orders-december.csv", tokens: 204_000 }, { label: "refund-policy.md", tokens: 106_000 }] },
          ],
        }}
        plan="Team plan"
        planHref="#"
        limits={[
          { label: "This session", used: 0.42, resets: "in 3 hours" },
          { label: "This week", used: 0.71, resets: "on Monday" },
        ]}
      />
    </div>
  );
}
