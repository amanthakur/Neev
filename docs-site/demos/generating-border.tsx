"use client";

import { AiButton, AiStatus, GeneratingBorder, Stack, Text } from "@amanthakur/neev";
import { useEffect, useState } from "react";

const TEXT = "Printed by hand in Bagru with a mud resist called dabu, then dipped in indigo three times. Small breaks in the pattern show where the mud cracked, so no two quilts are the same.";

export default function GeneratingBorderDemo() {
  const [shown, setShown] = useState(TEXT);
  const [writing, setWriting] = useState(false);
  useEffect(() => {
    if (!writing) return;
    let i = 0;
    const t = setInterval(() => {
      i += 3;
      setShown(TEXT.slice(0, i));
      if (i >= TEXT.length) {
        clearInterval(t);
        setWriting(false);
      }
    }, 30);
    return () => clearInterval(t);
  }, [writing]);
  return (
    <Stack gap="m" className="demo-stack" style={{ maxWidth: "28rem" }}>
      <GeneratingBorder active={writing}>
        <div style={{ padding: "var(--nv-space-l)", minHeight: "6.5rem" }}>
          <Text as="p">{shown}</Text>
        </div>
      </GeneratingBorder>
      {writing ? (
        <AiStatus>Writing a product description</AiStatus>
      ) : (
        <AiButton size="sm" onClick={() => (setShown(""), setWriting(true))}>
          Rewrite description
        </AiButton>
      )}
    </Stack>
  );
}
