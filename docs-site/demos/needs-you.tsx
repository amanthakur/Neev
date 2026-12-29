"use client";

import { NeedsYou, toast } from "@amanthakur/neev";

export default function NeedsYouDemo() {
  return (
    <div className="demo-wide">
      <NeedsYou
        items={[
          { id: "order", title: "Approve the reorder to Bagru", detail: "₹1,84,600, ready to send", onSelect: () => toast("Opened the order") },
          { id: "late", title: "Two customers asked about late quilts", detail: "Replies are drafted, not sent", onSelect: () => toast("Opened the drafts") },
          { id: "report", title: "Read the December report", detail: "Sales are up 8.4% on November", onSelect: () => toast("Opened the report") },
        ]}
      />
    </div>
  );
}
