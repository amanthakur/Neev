"use client";

import { Hide, Show, Text, useBreakpoint } from "@amanthakur/neev";

export default function ResponsiveDemo() {
  const bp = useBreakpoint();
  return (
    <div className="demo-stack">
      <Show above="md">
        <Text>You see this from 900px and wider.</Text>
      </Show>
      <Hide above="md">
        <Text>You see this below 900px.</Text>
      </Hide>
      <Text size="sm" tone="muted">
        Current breakpoint: {bp}
      </Text>
    </div>
  );
}
