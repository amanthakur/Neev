"use client";

import { Box, Text } from "@amanthakur/neev";

export default function BoxDemo() {
  return (
    <Box padding="l" background="sunken" radius="lg" className="demo-wide">
      <Box padding="l" background="raised" radius="md">
        <Text weight="semibold">Order #1042</Text>
        <Text as="p" size="sm" tone="muted">
          A raised card inside a sunken well. Both are Box.
        </Text>
      </Box>
    </Box>
  );
}
