"use client";

import { useState } from "react";
import { Text, TreeView } from "@amanthakur/neev";

export default function TreeViewDemo() {
  const [selected, setSelected] = useState("bedsheets");
  return (
    <div className="demo-stack">
      <TreeView
        label="Catalogue"
        selected={selected}
        onSelect={setSelected}
        defaultExpanded={["home", "bed"]}
        items={[
          {
            id: "home",
            label: "Home",
            icon: "folder",
            children: [
              { id: "bed", label: "Bed", icon: "folder", children: [{ id: "bedsheets", label: "Bedsheets", after: "24" }, { id: "quilts", label: "Quilts", after: "8" }] },
              { id: "table", label: "Table", icon: "folder", children: [{ id: "runners", label: "Runners", after: "12" }, { id: "napkins", label: "Napkins", after: "9" }] },
            ],
          },
          { id: "wear", label: "Wear", icon: "folder", children: [{ id: "stoles", label: "Stoles", after: "15" }, { id: "fabric", label: "Fabric by the metre", after: "31" }] },
          { id: "archive", label: "Archive", icon: "folder", disabled: true },
        ]}
      />
      <Text tone="muted">Selected: {selected}</Text>
    </div>
  );
}
