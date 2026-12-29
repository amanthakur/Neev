"use client";

import { useState } from "react";
import { CodeInput, Text } from "@amanthakur/neev";

export default function CodeInputDemo() {
  const [state, setState] = useState<"idle" | "ok" | "bad">("idle");
  return (
    <div className="demo-stack">
      <CodeInput
        label="Verification code"
        invalid={state === "bad"}
        onChange={() => setState("idle")}
        onComplete={(v) => setState(v === "000000" ? "bad" : "ok")}
      />
      <Text tone="muted" aria-live="polite">
        {state === "ok" ? "Code accepted." : state === "bad" ? "That code doesn’t match. Try again." : "Any 6 digits work, except 000000."}
      </Text>
      <CodeInput label="Invite code" length={4} type="text" defaultValue="NV" />
    </div>
  );
}
