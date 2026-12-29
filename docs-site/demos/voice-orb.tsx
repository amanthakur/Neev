"use client";

import { useState } from "react";
import { SegmentedControl, VoiceOrb, type VoiceState } from "@amanthakur/neev";

export default function VoiceOrbDemo() {
  const [state, setState] = useState<VoiceState>("idle");
  return (
    <div className="demo-stack demo-center">
      <VoiceOrb state={state} name="Neev" showLabel />
      <SegmentedControl
        label="State"
        size="sm"
        value={state}
        onValueChange={(v) => setState(v as VoiceState)}
        options={["idle", "listening", "thinking", "speaking", "muted"].map((s) => ({ value: s, label: s[0].toUpperCase() + s.slice(1) }))}
      />
    </div>
  );
}
