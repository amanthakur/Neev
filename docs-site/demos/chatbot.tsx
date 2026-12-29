"use client";

import { Button, Chatbot, createMockResponder } from "@amanthakur/neev";
import { useState } from "react";

// Swap createMockResponder for your own AI. See Chat engine.
const respond = createMockResponder(
  (messages) => {
    const q = messages[messages.length - 1].content.toLowerCase();
    if (q.includes("ship"))
      return {
        status: ["Looking up your order"],
        text: "Order **#1042** left Jaipur this morning by Delhivery. It should reach Pune on **Thursday**.\n\nI can’t change the address once it has shipped, but the courier can hold it for you.",
      };
    if (q.includes("wash"))
      return { text: "Hand-wash block prints in cold water with a mild soap, and dry them in the shade. The first two washes may bleed a little indigo, so wash them on their own." };
    return { text: "I can help with orders, delivery and caring for your prints. For returns, write to the studio team." };
  },
  { speed: 24 },
);

export default function ChatbotDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="primary" icon="chat" onClick={() => setOpen(true)}>
        Open the chatbot
      </Button>
      <Chatbot
        respond={respond}
        open={open}
        onOpenChange={setOpen}
        title="Ask Neev"
        subtitle="AI assistant. Answers can be wrong."
        greeting="Hi. I can track an order or explain how to care for your prints."
        suggestions={[{ prompt: "When will order #1042 ship?", icon: "box" }, { prompt: "How do I wash a block-printed quilt?", icon: "arch" }]}
        limits={["Can’t issue refunds or change payments"]}
      />
    </>
  );
}
