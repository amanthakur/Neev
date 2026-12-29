"use client";

import { useState } from "react";
import { ChipGroup, Text } from "@amanthakur/neev";

export default function ChipGroupDemo() {
  const [on, setOn] = useState(["paid"]);
  return (
    <div className="demo-stack">
      <ChipGroup
        label="Filter by status"
        value={on}
        onValueChange={setOn}
        options={[
          { value: "paid", label: "Paid", count: 128 },
          { value: "pending", label: "Pending", count: 13 },
          { value: "shipped", label: "Shipped", count: 96 },
          { value: "refunded", label: "Refunded", count: 4 },
        ]}
      />
      <Text tone="muted">Showing: {on.join(", ") || "all orders"}</Text>
      <ChipGroup label="Size" multiple={false} defaultValue={["double"]} options={[{ value: "single", label: "Single" }, { value: "double", label: "Double" }, { value: "king", label: "King" }]} />
    </div>
  );
}
