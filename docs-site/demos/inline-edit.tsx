"use client";

import { InlineEdit, Stack } from "@amanthakur/neev";

export default function InlineEditDemo() {
  return (
    <Stack gap="l" className="demo-stack">
      <InlineEdit label="Product name" showLabel defaultValue="Indigo dabu quilt" validate={(v) => (v.trim() ? undefined : "Give the product a name.")} />
      <InlineEdit
        label="Care note"
        showLabel
        multiline
        defaultValue="Hand-wash in cold water. Dry in the shade."
        onConfirm={async () => {
          await new Promise((r) => setTimeout(r, 600));
        }}
      />
    </Stack>
  );
}
