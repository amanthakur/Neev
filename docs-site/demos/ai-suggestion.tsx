"use client";

import { AiSuggestion, Text } from "@amanthakur/neev";
import { useState } from "react";

const VERSIONS = [
  "Hi Meera, your quilt ships on Friday and reaches Pune by Tuesday. We’ve added free gift-wrapping for the wedding.",
  "Hi Meera, good news: your quilt leaves Jaipur on Friday, gift-wrapped at no charge, and should arrive by Tuesday.",
];

export default function AiSuggestionDemo() {
  const [state, setState] = useState<"open" | "used" | "discarded">("open");
  const [v, setV] = useState(0);
  const [working, setWorking] = useState(false);
  if (state !== "open") {
    return (
      <Text tone="muted" aria-live="polite">
        {state === "used" ? "Reply added to the message box." : "Suggestion discarded."}{" "}
        <button className="nv-message-action" onClick={() => setState("open")}>Show it again</button>
      </Text>
    );
  }
  return (
    <div className="demo-stack" style={{ maxWidth: "30rem" }}>
      <AiSuggestion
        title="Suggested reply"
        acceptLabel="Use reply"
        working={working}
        onAccept={() => setState("used")}
        onDiscard={() => setState("discarded")}
        onEdit={() => setState("used")}
        onRetry={() => {
          setWorking(true);
          setTimeout(() => {
            setV((x) => (x + 1) % VERSIONS.length);
            setWorking(false);
          }, 1200);
        }}
      >
        {VERSIONS[v]}
      </AiSuggestion>
    </div>
  );
}
