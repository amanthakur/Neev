"use client";

import { useState } from "react";
import { ActionBar, Range, toast } from "@amanthakur/neev";

export default function ActionBarDemo() {
  const [bold, setBold] = useState(false);
  const [italic, setItalic] = useState(true);
  const [width, setWidth] = useState(100);
  return (
    <div className="demo-wide demo-stack">
      <div className="demo-resize" style={{ width: `${width}%` }}>
        <ActionBar
          label="Formatting"
          items={[
            { id: "bold", label: "Bold", icon: "zap", pressed: bold, onSelect: () => setBold(!bold) },
            { id: "italic", label: "Italic", icon: "pen", pressed: italic, onSelect: () => setItalic(!italic) },
            { id: "d1", divider: true },
            { id: "link", label: "Insert link", icon: "link", onSelect: () => toast("Link") },
            { id: "image", label: "Insert image", icon: "image", onSelect: () => toast("Image") },
            { id: "code", label: "Insert code", icon: "code", onSelect: () => toast("Code") },
            { id: "d2", divider: true },
            { id: "list", label: "Bulleted list", icon: "list", onSelect: () => toast("List") },
            { id: "table", label: "Insert table", icon: "table", onSelect: () => toast("Table") },
            { id: "mention", label: "Mention someone", icon: "users", onSelect: () => toast("Mention") },
          ]}
        />
      </div>
      <div className="demo-range">
        <Range label="Width of the bar" min={25} max={100} value={width} onChange={setWidth} formatValue={(v) => `${v}%`} />
      </div>
    </div>
  );
}
