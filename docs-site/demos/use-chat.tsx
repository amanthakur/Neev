"use client";

import { ChatComposer, ChatThread, createMockResponder, useChat, type Responder } from "@amanthakur/neev";

// A responder is one function. Stream strings for the answer, and objects for status, steps and sources.
const respond: Responder = async function* (messages, { signal }) {
  yield { type: "status", text: "Counting this week’s orders" };
  await wait(700, signal);
  yield { type: "step", step: { id: "orders", label: "Read 46 orders", status: "done" } };
  const reply = await createMockResponder({ text: `You asked: “${messages[messages.length - 1].content}”. This week there are **46 orders**, 9 more than last week.` }, { speed: 30 })(messages, { signal });
  if (typeof reply === "string") yield reply;
  else yield* reply;
};

function wait(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    const t = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => (clearTimeout(t), resolve()));
  });
}

export default function UseChatDemo() {
  const chat = useChat({ respond });
  return (
    <div className="demo-chat">
      <ChatThread messages={chat.messages} activity={chat.activity} onRetry={chat.retry} onEdit={chat.edit} onFeedback={chat.setFeedback} empty={<p className="muted">Ask how many orders came in.</p>} />
      <ChatComposer onSend={chat.send} busy={chat.status === "streaming"} onStop={chat.stop} placeholder="How many orders this week?" />
    </div>
  );
}
