"use client";

import { MentionList, MentionTag, type Mention } from "@amanthakur/neev";
import { useState } from "react";

const ITEMS: Mention[] = [
  { id: "call", label: "Call with Bagru dye house", meta: "Today", icon: "phone", group: "Calls" },
  { id: "pune", label: "Call with the Pune shop", meta: "Monday", icon: "phone", group: "Calls" },
  { id: "price", label: "Bagru price list", meta: "PDF", icon: "doc", group: "Files" },
];

export default function MentionDemo() {
  const [picked, setPicked] = useState([ITEMS[0]]);
  const left = ITEMS.filter((m) => !picked.includes(m));
  return (
    <div className="demo-stack demo-wide">
      <div className="demo-row">
        {picked.map((m) => (
          <MentionTag key={m.id} mention={m} onRemove={() => setPicked((all) => all.filter((x) => x !== m))} />
        ))}
      </div>
      {left.length > 0 && (
        <div style={{ position: "relative", minHeight: "14rem" }}>
          <div style={{ position: "absolute", inset: "0 0 auto" }}>
            <MentionList id="demo-mentions" items={left} active={0} side="bottom" onPick={(m) => setPicked((all) => [...all, m])} />
          </div>
        </div>
      )}
    </div>
  );
}
