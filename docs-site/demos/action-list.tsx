"use client";

import { useState } from "react";
import { ActionList, KeybindingHint, Text, toast } from "@amanthakur/neev";

export default function ActionListDemo() {
  const [labels, setLabels] = useState(["bug"]);
  return (
    <div className="demo-split">
      <div className="demo-card">
        <ActionList
          label="Order actions"
          items={[
            { id: "open", label: "Open order", leading: "eye", trailing: <KeybindingHint keys="Enter" size="sm" />, onSelect: () => toast("Order opened") },
            { id: "copy", label: "Copy order number", leading: "copy", onSelect: () => toast("Copied NV-4818") },
            { id: "assign", label: "Assign to Meera", leading: { avatar: "Meera Iyer" }, description: "She packs the Mumbai orders", onSelect: () => toast("Assigned") },
            { title: "Can’t be undone", items: [{ id: "delete", label: "Delete order", leading: "trash", danger: true, onSelect: () => toast("Nothing deleted. This is an example.") }] },
          ]}
        />
      </div>
      <div className="demo-card">
        <ActionList
          label="Labels"
          selectionMode="multiple"
          selected={labels}
          onSelectedChange={setLabels}
          descriptionLayout="inline"
          items={[
            { id: "bug", label: "Bug", description: "Something is broken" },
            { id: "docs", label: "Docs", description: "Writing and guides" },
            { id: "design", label: "Design", description: "How it looks" },
            { id: "old", label: "Wontfix", description: "Retired", disabled: true },
          ]}
        />
        <Text tone="muted">Picked: {labels.join(", ") || "none"}</Text>
      </div>
    </div>
  );
}
