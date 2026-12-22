"use client";

// Example AI chat. Every answer is scripted in replies.ts; connect your own AI by replacing
// `respond` with a function that streams the same chunks.
import { AssistantChat, createMockResponder, type Conversation } from "neev";
import { pick } from "./replies";

const respond = createMockResponder((messages) => pick(messages[messages.length - 1].content), { speed: 14 });

const earlier: Conversation[] = [
  {
    id: "fair",
    title: "Stall plan for the January fair",
    updatedAt: 3,
    messages: [
      { id: "a", role: "user", content: "What should we take to the January fair?" },
      { id: "b", role: "assistant", status: "done", content: "Take the **indigo dabu** range and table linen: they sold best at the last two fairs. Leave the heavy quilts; buyers asked for them to be shipped." },
    ],
  },
  {
    id: "reply",
    title: "Reply to a late delivery",
    updatedAt: 2,
    messages: [
      { id: "c", role: "user", content: "Draft a reply to Kabir about his late order." },
      { id: "d", role: "assistant", status: "done", content: "Hi Kabir, I’m sorry your order is late. It left Jaipur this morning and should reach you on Monday. I’ve refunded the shipping charge." },
    ],
  },
];

export function AiChat() {
  return (
    <div className="example-ai-chat">
      <AssistantChat
        respond={respond}
        assistantName="Neev"
        greeting="What do you want to know?"
        models={[
          { id: "fast", label: "Neev Fast" },
          { id: "deep", label: "Neev Thorough" },
        ]}
        suggestions={[
          { prompt: "How did December go?", icon: "chart" },
          { prompt: "Weather in Jaipur this week", icon: "cloud-sun" },
          { prompt: "Dye suppliers near Sanganer", icon: "location" },
          { prompt: "Write a washing care card for customers", icon: "globe" },
        ]}
        commands={[
          { id: "report", label: "report", description: "Sum up the month’s sales", icon: "chart", insert: "How did December go?" },
          { id: "weather", label: "weather", description: "Forecast for the dyeing yard", icon: "cloud-sun", insert: "Weather in Jaipur this week" },
          { id: "price", label: "price", description: "Our share price", icon: "trending-up", insert: "NEEV share price" },
          { id: "nearby", label: "nearby", description: "Find suppliers near the studio", icon: "location", insert: "Dye suppliers near Sanganer" },
          { id: "research", label: "research", description: "Search the web and cite sources", icon: "globe", insert: "Write a washing care card for customers" },
        ]}
        limits={["Answers are scripted in this example", "Type / for commands"]}
        initialConversations={earlier}
        attachments="image/*,.pdf,.csv"
      />
    </div>
  );
}
