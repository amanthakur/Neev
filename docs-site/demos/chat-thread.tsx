"use client";

import { ChatThread, type ChatMessage } from "@amanthakur/neev";

const messages: ChatMessage[] = [
  { id: "1", role: "user", content: "Draft a reply to Meera about her late order." },
  {
    id: "2",
    role: "assistant",
    status: "done",
    reasoningMs: 3200,
    reasoning: "Her order #1038 was delayed by the dye house. Apologise once, give the new date, offer free shipping on the next order.",
    content:
      "Here is a draft:\n\n> Hi Meera, your quilt took longer at the dye house than we planned. It ships on **Friday** and reaches you by Tuesday. Your next order ships free.\n\nWant it shorter, or in Hindi?",
  },
];

export default function ChatThreadDemo() {
  return (
    <div className="demo-chat">
      <ChatThread messages={messages} assistantName="Neev" onRetry={() => {}} onEdit={() => {}} onFeedback={() => {}} label="Reply to Meera" />
    </div>
  );
}
