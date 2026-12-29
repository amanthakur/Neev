"use client";

import { AiButton, Inline } from "@amanthakur/neev";
import { useState } from "react";

export default function AiButtonDemo() {
  const [working, setWorking] = useState(false);
  return (
    <Inline gap="m" wrap>
      <AiButton appearance="bold">Ask Neev</AiButton>
      <AiButton
        working={working}
        onClick={() => {
          setWorking(true);
          setTimeout(() => setWorking(false), 2000);
        }}
      >
        {working ? "Summarising" : "Summarise order notes"}
      </AiButton>
      <AiButton size="sm" icon="mail">
        Draft reply
      </AiButton>
    </Inline>
  );
}
