"use client";

import { useState } from "react";
import { ChatComposer, PromptLibrary } from "@amanthakur/neev";

export default function PromptLibraryDemo() {
  const [draft, setDraft] = useState({ text: "", key: 0 });
  return (
    <div className="demo-split">
      <div className="demo-card">
        <PromptLibrary
          onPick={(p) => setDraft((d) => ({ text: p.prompt, key: d.key + 1 }))}
          prompts={[
            { id: "1", title: "Weekly summary", prompt: "Sum up this week’s orders, refunds and low stock in 5 bullets.", category: "Reports", icon: "chart" },
            { id: "2", title: "Month against last month", prompt: "Compare this month’s sales with last month, by channel.", category: "Reports", icon: "chart" },
            { id: "3", title: "Kind reply to a late order", prompt: "Draft a short, kind reply to a customer whose order is late.", category: "Customers", icon: "mail" },
            { id: "4", title: "Product description", prompt: "Write a 60-word product description in our voice for:", category: "Writing", icon: "pen" },
          ]}
        />
      </div>
      <ChatComposer
        onSend={() => setDraft((d) => ({ text: "", key: d.key + 1 }))}
        draft={draft.text}
        draftKey={draft.key}
        placeholder="Pick a prompt, or type / for commands"
        commands={[
          { id: "sum", label: "summary", description: "This week in 5 bullets", icon: "chart", insert: "Sum up this week’s orders, refunds and low stock in 5 bullets." },
          { id: "reply", label: "reply", description: "A kind reply to a customer", icon: "mail", insert: "Draft a short, kind reply to a customer whose order is late." },
          { id: "hindi", label: "hindi", description: "Translate the last answer", icon: "globe", insert: "Translate your last answer into Hindi." },
        ]}
      />
    </div>
  );
}
