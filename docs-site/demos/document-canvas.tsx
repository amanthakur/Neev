"use client";

import { Button, DocumentCanvas } from "@amanthakur/neev";

export default function DocumentCanvasDemo() {
  return (
    <div className="demo-frame demo-canvas">
      <DocumentCanvas title="January restock plan" meta="Version 3" working="Updating the order" actions={<Button size="sm" variant="primary">Send to Bagru</Button>}>
        <h2>January restock plan</h2>
        <p>Restock four prints for ₹1,84,600. Indigo dabu sold out twice in December, so it takes almost half the budget.</p>
        <h3>Before it goes out</h3>
        <p>Check the double bedsheet count. The stock sheet and the shelf count differ by 4.</p>
      </DocumentCanvas>
    </div>
  );
}
