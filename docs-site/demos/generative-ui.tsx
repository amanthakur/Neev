"use client";

import { ChatThread, type ChatMessage } from "@amanthakur/neev";

const messages: ChatMessage[] = [
  { id: "q", role: "user", content: "Will it rain in Pune tomorrow?" },
  {
    id: "a",
    role: "assistant",
    status: "done",
    content: "No rain expected. Mild and cloudy, **24°** at the warmest.",
    parts: [
      { id: "tool", kind: "tool", data: { name: "Get forecast", status: "done", icon: "cloud-sun", durationMs: 820, input: { place: "Pune", day: "tomorrow" } } },
      {
        id: "card",
        kind: "weather",
        data: {
          location: "Pune",
          updated: "Example forecast",
          now: { temp: 21, kind: "cloud" },
          high: 24,
          low: 16,
          hourly: [
            { time: "9 am", temp: 18, kind: "cloud" },
            { time: "12 pm", temp: 22, kind: "cloud-sun" },
            { time: "3 pm", temp: 24, kind: "cloud-sun" },
            { time: "6 pm", temp: 21, kind: "cloud" },
          ],
        },
      },
    ],
  },
];

// In a real app the responder streams { type: "part", part } chunks; here the reply is already done.
export default function GenerativeUiDemo() {
  return (
    <div className="demo-wide demo-chat">
      <ChatThread messages={messages} assistantName="Neev" label="Example conversation" />
    </div>
  );
}
