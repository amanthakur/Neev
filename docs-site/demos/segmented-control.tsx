"use client";

import { useState } from "react";
import { SegmentedControl, Text } from "@amanthakur/neev";

export default function SegmentedControlDemo() {
  const [view, setView] = useState("board");
  return (
    <div className="demo-stack">
      <SegmentedControl
        label="View"
        value={view}
        onValueChange={setView}
        options={[
          { value: "list", label: "List", icon: "list" },
          { value: "board", label: "Board", icon: "grid" },
          { value: "table", label: "Table", icon: "table" },
        ]}
      />
      <Text tone="muted">Showing orders as a {view}.</Text>
      <SegmentedControl size="sm" label="Range" defaultValue="week" options={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }]} />
      <SegmentedControl
        iconOnly
        size="sm"
        label="Align text"
        options={[
          { value: "left", label: "Align left", icon: "menu" },
          { value: "list", label: "Bulleted", icon: "list" },
          { value: "code", label: "Code", icon: "code" },
        ]}
      />
    </div>
  );
}
