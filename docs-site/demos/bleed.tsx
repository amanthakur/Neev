"use client";

import { Bleed, Box, Text } from "@amanthakur/neev";

export default function BleedDemo() {
  return (
    <Box padding="l" background="raised" radius="lg" className="demo-stack">
      <Text weight="semibold">Bagru batch 48</Text>
      <Bleed inline="l">
        <Box padding="m" background="accent">
          <Text size="sm">This band runs edge to edge, past the card’s padding.</Text>
        </Box>
      </Bleed>
      <Text size="sm" tone="muted">40 quilts, dispatch Friday</Text>
    </Box>
  );
}
