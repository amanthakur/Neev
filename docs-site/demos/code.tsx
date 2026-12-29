"use client";

import { Code, CodeBlock, Stack, Text } from "@amanthakur/neev";

const SNIPPET = `import { DataTable } from "@amanthakur/neev";

export function Orders({ orders }) {
  return (
    <DataTable
      label="Orders"
      data={orders}
      rowKey={(o) => o.id}
      selectable
      columns={columns}
    />
  );
}`;

export default function CodeDemo() {
  return (
    <Stack gap="m" className="demo-wide">
      <Text as="p">
        Install with <Code>npm install github:amanthakur/Neev</Code>, then import <Code>neev/styles.css</Code> once.
      </Text>
      <CodeBlock code={SNIPPET} title="orders.tsx" showLineNumbers highlight="9-10" />
    </Stack>
  );
}
