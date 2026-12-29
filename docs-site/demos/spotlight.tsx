"use client";

import { Button, Inline, Spotlight } from "@amanthakur/neev";
import { useState } from "react";

export default function SpotlightDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div className="demo-stack" style={{ justifyItems: "start" }}>
      <Inline gap="s" wrap>
        <Button id="tour-new" variant="primary" icon="plus">
          New order
        </Button>
        <Button id="tour-export" icon="download">
          Export
        </Button>
        <Button id="tour-help" variant="ghost" icon="help" aria-label="Help" />
      </Inline>
      <Button size="sm" onClick={() => setOpen(true)}>
        Start the tour
      </Button>
      <Spotlight
        open={open}
        onClose={() => setOpen(false)}
        steps={[
          { target: "#tour-new", title: "Add orders yourself", content: "Phone and studio orders go here too, so every sale is in one list." },
          { target: "#tour-export", title: "Export for your accountant", content: "Download this month’s orders as CSV or Excel." },
          { target: "#tour-help", title: "Help is here", content: "Guides and a way to reach the Neev team." },
        ]}
      />
    </div>
  );
}
