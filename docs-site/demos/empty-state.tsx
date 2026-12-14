"use client";

import { Button, EmptyState } from "neev";

export default function EmptyStateDemo() {
  return (
    <div className="demo-dashed demo-wide">
      <EmptyState
        icon="box"
        title="No products yet"
        description="Add your first product to start taking orders. You can import a spreadsheet later."
        action={<Button variant="primary" icon="plus">Add a product</Button>}
      />
    </div>
  );
}
