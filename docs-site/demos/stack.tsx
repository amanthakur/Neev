"use client";

import { Button, Input, Label, Stack } from "@amanthakur/neev";

export default function StackDemo() {
  return (
    <Stack gap="l" className="demo-stack">
      <Stack gap="s">
        <Label htmlFor="stack-name">Customer name</Label>
        <Input id="stack-name" defaultValue="Meera Joshi" />
      </Stack>
      <Stack gap="s">
        <Label htmlFor="stack-city">City</Label>
        <Input id="stack-city" defaultValue="Pune" />
      </Stack>
      <Button variant="primary">Save customer</Button>
    </Stack>
  );
}
