"use client";

import { AskComposer, toast, type Mention } from "@amanthakur/neev";

const MENTIONS: Mention[] = [
  { id: "call", label: "Call with Bagru dye house", meta: "Today", icon: "phone", group: "Calls" },
  { id: "order", label: "Order 2291", meta: "Kabir Mehta", icon: "box", group: "Orders" },
  { id: "stock", label: "January stock count", meta: "Table", icon: "table", group: "Files" },
];

export default function AskComposerDemo() {
  return (
    <div className="demo-wide">
      <AskComposer
        onSend={(text, { mentions, files }) => toast(`Sent “${text}” with ${mentions.length + files.length} added`)}
        mentions={MENTIONS}
        defaultMentions={[MENTIONS[0]]}
        models={[
          { id: "fast", label: "Neev Fast", description: "Quick answers" },
          { id: "deep", label: "Neev Deep", description: "Thinks first" },
        ]}
        tools={[
          { id: "web", label: "Search the web", icon: "globe" },
          { id: "shop", label: "Use shop records", icon: "book" },
        ]}
        attachments
        voice
        placeholder="Ask, or type @ to add something"
        disclaimer="AI can make mistakes. Check important information."
      />
    </div>
  );
}
