"use client";

import { useState } from "react";
import { SelectPanel, Text } from "@amanthakur/neev";

const PEOPLE = ["Meera Iyer", "Kabir Mehta", "Rohan Das", "Zoya Khan", "Ananya Rao", "Arjun Nair", "Ishita Verma", "Dev Malhotra"];

export default function SelectPanelDemo() {
  const [labels, setLabels] = useState(["bug", "design"]);
  const [owner, setOwner] = useState(["Meera Iyer"]);
  return (
    <div className="demo-stack">
      <div className="demo-row">
        <SelectPanel
          title="Labels"
          selected={labels}
          onSelectedChange={setLabels}
          items={[
            { id: "bug", label: "Bug", description: "Something is broken" },
            { id: "docs", label: "Docs", description: "Writing and guides" },
            { id: "design", label: "Design", description: "How it looks" },
            { id: "perf", label: "Speed", description: "Pages load slowly" },
            { id: "a11y", label: "Accessibility", description: "Keyboard, screen readers, contrast" },
          ]}
        />
        <SelectPanel title="Owner" selectionMode="single" selected={owner} onSelectedChange={setOwner} placeholder="Find a person" items={PEOPLE.map((p) => ({ id: p, label: p, leading: { avatar: p } }))} />
      </div>
      <Text tone="muted">
        Labels: {labels.join(", ") || "none"}. Owner: {owner[0] ?? "nobody"}.
      </Text>
    </div>
  );
}
