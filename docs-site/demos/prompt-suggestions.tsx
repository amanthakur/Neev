"use client";

import { PromptSuggestions } from "@amanthakur/neev";
import { useState } from "react";

export default function PromptSuggestionsDemo() {
  const [picked, setPicked] = useState("");
  return (
    <div className="demo-stack demo-wide">
      <PromptSuggestions
        layout="grid"
        onPick={setPicked}
        suggestions={[
          { prompt: "Which prints sold best this month?", icon: "chart" },
          { prompt: "Draft a restock email to the Bagru dye house", icon: "mail" },
          { prompt: "Summarise yesterday’s customer messages", icon: "chat" },
        ]}
        limits={["Can’t see payments or bank details", "Doesn’t know prices changed after 1 December"]}
      />
      <p className="muted" aria-live="polite">{picked ? `Would send: ${picked}` : "Pick a suggestion."}</p>
    </div>
  );
}
