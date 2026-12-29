"use client";

import { ToolCall } from "@amanthakur/neev";

export default function ToolCallDemo() {
  return (
    <div className="demo-wide">
      <ToolCall name="Search orders" icon="bag" status="done" durationMs={1240} defaultOpen input={{ city: "Pune", status: "unshipped" }} output={{ count: 3, orders: ["NV-4818", "NV-4821", "NV-4830"] }} />
      <ToolCall name="Read stock" icon="box" status="running" input={{ below: "2 weeks of sales" }} />
      <ToolCall name="Send email" icon="mail" status="error" durationMs={3100} error="The mail server refused the address. The draft is saved; check the address and send it yourself." />
    </div>
  );
}
