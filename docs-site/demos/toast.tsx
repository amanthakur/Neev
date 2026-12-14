"use client";

import { Button, Toaster, toast } from "neev";

export default function ToastDemo() {
  return (
    <div className="demo-row">
      <Button onClick={() => toast.success("Order shipped", { description: "Ananya will get a tracking email." })}>Ship order</Button>
      <Button onClick={() => toast("Draft saved", { action: { label: "Undo", onClick: () => toast("Draft restored") } })}>Save draft</Button>
      <Button onClick={() => toast.error("Payment failed", { description: "The bank declined the card. Ask the customer to try another one." })}>Charge card</Button>
      <Toaster />
    </div>
  );
}
