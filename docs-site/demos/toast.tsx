"use client";

import { Button, toast } from "@amanthakur/neev";

// Put <Toaster /> once in your layout. Then call toast() from anywhere.
export default function ToastDemo() {
  return (
    <div className="demo-row">
      <Button onClick={() => toast.success("Order shipped", { description: "Ananya will get a tracking email." })}>Ship order</Button>
      <Button onClick={() => toast("Draft saved", { action: { label: "Undo", onClick: () => toast("Draft restored") } })}>Save draft</Button>
      <Button onClick={() => toast.error("Payment failed", { description: "The bank declined the card. Ask the customer to try another one." })}>Charge card</Button>
      <Button
        onClick={() =>
          toast.warning("Batch 48 is a day late", {
            description: "6 orders will ship on Saturday instead of Friday.",
            appearance: "bold",
            duration: Infinity,
            actions: [
              { label: "View orders", onClick: () => {} },
              { label: "Tell customers", onClick: () => toast.success("6 customers told") },
            ],
          })
        }
      >
        Show a flag
      </Button>
    </div>
  );
}
