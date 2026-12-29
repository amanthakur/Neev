"use client";

import { Button, Divider, Text } from "@amanthakur/neev";

export default function DividerDemo() {
  return (
    <div className="demo-stack">
      <Button icon="mail">Continue with email</Button>
      <Divider>or</Divider>
      <Button icon="lock">Use a passkey</Button>
      <Divider align="start">Older</Divider>
      <div className="demo-row">
        <Text>Orders</Text>
        <Divider orientation="vertical" />
        <Text>Customers</Text>
        <Divider orientation="vertical" />
        <Text>Stock</Text>
      </div>
    </div>
  );
}
