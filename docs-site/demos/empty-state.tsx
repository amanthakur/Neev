"use client";

import { Button, EmptyState, NeevCharacter } from "@amanthakur/neev";

export default function EmptyStateDemo() {
  return (
    <div className="demo-dashed demo-wide">
      <EmptyState
        art={<NeevCharacter kind="pointed" look="down" size={88} />}
        title="No products yet"
        description="Add your first product to start taking orders. You can import a spreadsheet later."
        action={<Button variant="primary" icon="plus">Add a product</Button>}
      />
    </div>
  );
}
