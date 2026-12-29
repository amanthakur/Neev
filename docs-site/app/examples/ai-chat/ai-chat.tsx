"use client";

// Example AI chat. Every answer is scripted in replies.ts; connect your own AI by replacing
// `respond` with a function that streams the same chunks.
import { AssistantChat, createMockResponder, type Conversation } from "@amanthakur/neev";
import { pick } from "./replies";

const respond = createMockResponder((messages) => pick(messages[messages.length - 1].content), { speed: 14 });

const earlier: Conversation[] = [
  {
    id: "restock",
    title: "January restock",
    updatedAt: 4,
    messages: [
      { id: "r1", role: "user", content: "How much indigo should I order for January?" },
      {
        id: "r2",
        role: "assistant",
        status: "done",
        content:
          "# Order 40 bedsheets, by 5 January\n\nIndigo dabu sold out twice this month, on the 9th and the 18th. Forty pieces cover six weeks at the current rate [1]. Bagru raises its prices by 8% on the 5th, so ordering late costs about ₹7,400 more [2].\n\n| Supplier | Per piece | Arrives | 40 pieces |\n| --- | --- | --- | --- |\n| Bagru dye house | ₹2,300 | 12 January | ₹92,000 |\n| Kesari Colours | ₹2,450 | 9 January | ₹98,000 |\n| Sanganer Prints | ₹2,520 | 20 January | ₹1,00,800 |",
        parts: [
          {
            id: "p1",
            kind: "thinking",
            data: {
              durationMs: 9000,
              steps: [
                { id: "1", title: "Counted December sales", detail: "1,204 orders, 61 of them indigo dabu bedsheets", status: "done" },
                { id: "2", title: "Checked the shelf", detail: "4 bedsheets left", status: "done" },
                { id: "3", title: "Compared three price lists", detail: "Bagru is the cheapest until 5 January", status: "done" },
              ],
            },
          },
        ],
        sources: [
          { id: "s1", title: "December orders", meta: "1,204 rows, updated today" },
          { id: "s2", title: "Bagru price list", meta: "Page 2, “Prices from 5 January”" },
          { id: "s3", title: "Stock count", meta: "21 December" },
        ],
        followUps: ["Draft the order to Bagru", "What if sales slow down?"],
      },
    ],
  },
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
    <main className="example-ai-chat">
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
        defaultConversation="restock"
        attachments="image/*,.pdf,.csv"
      />
    </main>
  );
}
