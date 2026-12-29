"use client";

import { AgentTaskList } from "@amanthakur/neev";

export default function AgentTaskListDemo() {
  return (
    <div className="demo-wide">
      <AgentTaskList
        tasks={[
          { id: "1", label: "Find items with less than two weeks of stock", status: "done", owner: "Stock" },
          { id: "2", label: "Get prices from the supplier list", status: "done", owner: "Stock" },
          { id: "3", label: "Draft reorder emails", status: "doing", owner: "Writer" },
          { id: "4", label: "Ask Meera to approve", status: "todo" },
          { id: "5", label: "Order new packaging", status: "cancelled" },
        ]}
      />
    </div>
  );
}
