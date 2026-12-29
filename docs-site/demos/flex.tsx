"use client";

import { Box, Flex, Text } from "@amanthakur/neev";

export default function FlexDemo() {
  return (
    <Flex direction={{ base: "column", md: "row" }} gap="l" className="demo-wide">
      <Box padding="l" background="sunken" radius="md" style={{ flex: 1 }}>
        <Text>Stacked on phones</Text>
      </Box>
      <Box padding="l" background="sunken" radius="md" style={{ flex: 2 }}>
        <Text>Side by side from 900px</Text>
      </Box>
    </Flex>
  );
}
