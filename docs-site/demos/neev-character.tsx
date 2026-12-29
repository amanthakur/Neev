"use client";

import { NEEV_CHARACTERS, NeevCharacter, SegmentedControl, type NeevMood } from "@amanthakur/neev";
import { useState } from "react";

export default function NeevCharacterDemo() {
  const [mood, setMood] = useState<NeevMood>("calm");
  const [state, setState] = useState<"idle" | "thinking" | "speaking">("idle");
  return (
    <div className="demo-stack demo-wide" style={{ justifyItems: "center", gap: "1.5rem" }}>
      <div className="demo-row" style={{ gap: "1.5rem" }}>
        {NEEV_CHARACTERS.map((kind) => (
          <NeevCharacter key={kind} kind={kind} mood={mood} state={state} look="pointer" size={112} label={kind} />
        ))}
      </div>
      <SegmentedControl label="Mood" value={mood} onValueChange={(v) => setMood(v as NeevMood)} options={["calm", "happy", "focused", "surprised", "asleep"].map((v) => ({ value: v, label: v[0].toUpperCase() + v.slice(1) }))} />
      <SegmentedControl label="State" value={state} onValueChange={(v) => setState(v as typeof state)} options={["idle", "thinking", "speaking"].map((v) => ({ value: v, label: v[0].toUpperCase() + v.slice(1) }))} />
    </div>
  );
}
