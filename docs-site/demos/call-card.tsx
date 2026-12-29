"use client";

import { CallCard } from "@amanthakur/neev";
import { useState } from "react";

export default function CallCardDemo() {
  const [state, setState] = useState<"idle" | "reading" | "done">("idle");
  return (
    <div className="demo-stack">
      <CallCard
        headingLevel={3}
        name="Bagru dye house"
        when="Today, 10:30, 24 min"
        people={[{ name: "Ramesh Chhipa" }, { name: "Kabir Mehta" }]}
        summarising={state === "reading"}
        onSummarise={() => {
          setState("reading");
          setTimeout(() => setState("done"), 1100);
        }}
        summary={
          state === "done" && (
            <ul>
              <li>He can deliver 40 bedsheets by 12 January.</li>
              <li>Prices go up on 5 January.</li>
              <li>He wants half in advance.</li>
            </ul>
          )
        }
      />
    </div>
  );
}
