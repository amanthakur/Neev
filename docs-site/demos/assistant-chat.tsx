"use client";

import { AssistantChat, createMockResponder } from "@amanthakur/neev";

const respond = createMockResponder(
  {
    status: ["Reading December orders", "Comparing with November"],
    steps: [
      { id: "orders", label: "Read 214 December orders" },
      { id: "stock", label: "Checked stock in Bagru" },
    ],
    reasoning: "Compare unit sales per product line, then check which lines are close to running out.",
    text: "December sales are up **18%** on November [1]. Two lines are close to running out:\n\n- **Indigo dabu quilts**: 6 left, about 9 days of sales\n- **Kantha throws**: 11 left\n\nThe next Bagru batch arrives on Friday [2], so the quilts may sell out first.",
    sources: [
      { id: "1", title: "December sales report", meta: "Orders, 1–14 Dec" },
      { id: "2", title: "Bagru dye house schedule", meta: "Batch 48", excerpt: "Batch 48, 40 quilts, dispatch Friday 19 December.", highlight: "dispatch Friday 19 December" },
    ],
  },
  { speed: 18 },
);

export default function AssistantChatDemo() {
  return (
    <div className="demo-assistant">
      <AssistantChat
        respond={respond}
        assistantName="Neev"
        headingLevel={2}
        models={[{ id: "fast", label: "Fast" }, { id: "deep", label: "Thorough" }]}
        suggestions={[
          { prompt: "How are December sales going?", icon: "chart" },
          { prompt: "Which products are running low?", icon: "box" },
        ]}
      />
    </div>
  );
}
