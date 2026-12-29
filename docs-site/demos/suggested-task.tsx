"use client";

import { SuggestedTask, toast } from "@amanthakur/neev";

export default function SuggestedTaskDemo() {
  return (
    <div className="demo-stack">
      <SuggestedTask reason="Because 2 parcels are late" task="Write to the two customers" onStart={() => toast("Neev is drafting two notes")} />
      <SuggestedTask reason="Because indigo sold out twice" task="Plan the January restock" onStart={() => toast("Neev is reading December’s orders")} />
    </div>
  );
}
