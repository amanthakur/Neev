"use client";

import { Link, Stack, Text } from "@amanthakur/neev";

export default function LinkDemo() {
  return (
    <Stack gap="s" className="demo-stack">
      <Text as="p">
        Read the <Link href="#care">care guide</Link> before the first wash.
      </Text>
      <Text as="p">
        Natural dyes are explained in the <Link href="https://example.com" external>dye guide</Link>.
      </Text>
      <Text as="p">
        <Link href="#orders" appearance="subtle">See all orders</Link>
      </Text>
    </Stack>
  );
}
