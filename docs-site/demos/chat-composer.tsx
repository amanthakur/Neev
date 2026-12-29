"use client";

import { ChatComposer, Select } from "@amanthakur/neev";
import { useState } from "react";

export default function ChatComposerDemo() {
  const [sent, setSent] = useState("");
  return (
    <div className="demo-stack">
      <ChatComposer
        onSend={(text, files) => setSent(`${text}${files.length ? ` (${files.length} file)` : ""}`)}
        placeholder="Ask about orders, stock or customers"
        attachments="image/*,.pdf"
        tools={
          <Select aria-label="Model" defaultValue="fast" className="demo-model">
            <option value="fast">Fast</option>
            <option value="deep">Thorough</option>
          </Select>
        }
        disclaimer="Neev can make mistakes. Check important details."
      />
      <p className="muted" aria-live="polite">{sent ? `Sent: ${sent}` : "Nothing sent yet."}</p>
    </div>
  );
}
