"use client";

import { ProgressTracker } from "@amanthakur/neev";

export default function ProgressTrackerDemo() {
  return (
    <div className="demo-wide">
      <ProgressTracker
        label="Order #1042"
        steps={[
          { id: "ordered", label: "Ordered", status: "done", href: "#ordered" },
          { id: "dyed", label: "Dyed in Bagru", status: "done", href: "#dyed" },
          { id: "printing", label: "Block printing", status: "current" },
          { id: "packed", label: "Packed", status: "todo" },
          { id: "shipped", label: "Shipped", status: "todo" },
        ]}
      />
    </div>
  );
}
