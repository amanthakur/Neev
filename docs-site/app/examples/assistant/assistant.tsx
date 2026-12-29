"use client";

import { AssistantChat, NeedsYou, createMockResponder, type Conversation } from "@amanthakur/neev";
import { fallback, replies } from "./replies";

const respond = createMockResponder(
  (messages) => {
    const question = messages[messages.length - 1].content;
    return replies.find((r) => r.match.test(question))?.reply ?? fallback;
  },
  { speed: 16 },
);

const earlier: Conversation[] = [
  {
    id: "welcome-email",
    title: "Welcome email for new wholesale buyers",
    updatedAt: 2,
    messages: [
      { id: "a", role: "user", content: "Write a short welcome email for new wholesale buyers." },
      { id: "b", role: "assistant", status: "done", content: "Subject: Welcome to Neev\n\nThank you for your first order. Every piece is printed by hand in Bagru, so small variations are part of the work. Your orders ship within **5 working days**." },
    ],
  },
  {
    id: "diwali",
    title: "Diwali sale results",
    updatedAt: 1,
    messages: [
      { id: "c", role: "user", content: "How did the Diwali sale do?" },
      { id: "d", role: "assistant", status: "done", content: "The sale brought in **₹2,14,000** over five days, 40% more than last year. Table linen sold best." },
    ],
  },
];

export function Assistant() {
  return (
    <main className="example-assistant">
      <AssistantChat
        respond={respond}
        assistantName="Neev"
        greeting="Pick up where you left off"
        start={
          <NeedsYou
            items={[
              { id: "restock", title: "January restock plan", detail: "One change is waiting for you to keep or undo", href: "../ai-workspace/" },
              { id: "runs", title: "Restock check", detail: "Needs your approval to send the order", href: "../agent-runs/" },
            ]}
          />
        }
        models={[
          { id: "fast", label: "Neev Fast" },
          { id: "deep", label: "Neev Thorough" },
        ]}
        suggestions={[
          { prompt: "How are December sales going?", icon: "chart" },
          { prompt: "Make a CSV of products running low", icon: "box" },
          { prompt: "Write a product description for the dabu quilt", icon: "pen" },
          { prompt: "When does the Bagru agreement renew?", icon: "doc" },
        ]}
        limits={["Can’t see payments or bank details", "Answers are scripted in this example"]}
        initialConversations={earlier}
        attachments="image/*,.pdf,.csv"
      />
    </main>
  );
}
