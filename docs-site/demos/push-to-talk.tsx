"use client";

import { useState } from "react";
import { PushToTalk } from "@amanthakur/neev";

export default function PushToTalkDemo() {
  const [active, setActive] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  return (
    <div className="demo-stack demo-center">
      <PushToTalk active={active} onStart={() => (setActive(true), setLog((l) => ["Started listening", ...l].slice(0, 3)))} onEnd={() => (setActive(false), setLog((l) => ["Sent", ...l].slice(0, 3)))} />
      <p className="demo-muted" aria-live="polite">
        {log[0] ?? "Hold the button or Space. Tap once to keep it on."}
      </p>
    </div>
  );
}
