"use client";

import { Badge } from "@amanthakur/neev";

export default function BadgeDemo() {
  return (
    <div className="demo-row">
      <Badge>Draft</Badge>
      <Badge tone="accent">Shipped</Badge>
      <Badge tone="success" icon="check">Paid</Badge>
      <Badge tone="warning">Pending</Badge>
      <Badge tone="danger">Refunded</Badge>
      <Badge tone="outline">Wholesale</Badge>
      <Badge tone="solid">New</Badge>
    </div>
  );
}
