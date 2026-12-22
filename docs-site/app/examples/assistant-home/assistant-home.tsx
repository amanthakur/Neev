"use client";

// The first screen of the day. It opens with decisions, not a blank box: what is ready, what
// finished overnight, and then a place to ask. Answers are scripted.
import { Button, ChatComposer, ChatThread, NeedsYou, RunHistory, createMockResponder, useChat } from "neev";
import { AppShell } from "../_shell/app-shell";
import "./assistant-home.css";

const respond = createMockResponder(
  (messages) => {
    const q = messages[messages.length - 1].content.toLowerCase();
    if (/late|quilt|customer/.test(q))
      return { text: "Two quilts are late: **Kabir Mehta’s** (4 days) and **Ananya Iyer’s** (2 days). Both parcels left Jaipur this morning. I drafted a reply to each; neither has been sent." };
    if (/december|sales|report/.test(q)) return { text: "December brought in **₹4,82,300** from 1,204 orders, up 8.4% on November. Table linen grew most. Refunds stayed at 1.8%." };
    return { text: "I can look that up in your orders, stock and customer messages. In this example I only know about **late quilts** and **December sales**." };
  },
  { speed: 16 },
);

export function AssistantHome() {
  const chat = useChat({ respond });
  const talking = chat.messages.length > 0;
  const needs = [
    { id: "order", title: "Approve the reorder to Bagru", detail: "₹1,84,600 for 128 pieces, ready to send", href: "../agent-runs/" },
    { id: "late", title: "Two customers asked about late quilts", detail: "Replies are drafted, not sent", onSelect: () => chat.send("Which customers have late quilts?") },
    { id: "report", title: "Read the December report", detail: "Sales are up 8.4% on November", onSelect: () => chat.send("How did December go?") },
  ];
  return (
    <AppShell
      page="home"
      title="Neev"
      description="Tuesday, 22 December"
      actions={
        talking ? (
          <Button size="sm" icon="chevron-left" onClick={chat.clear}>
            Back to today
          </Button>
        ) : undefined
      }
    >
      <div className="ah" data-talking={talking || undefined}>
        {talking ? (
          <ChatThread className="ah__thread" messages={chat.messages} activity={chat.activity} assistantName="Neev" onRetry={chat.retry} onFeedback={chat.setFeedback} label="Chat with Neev" />
        ) : (
          <>
            <section className="ah__now" aria-labelledby="ah-hello">
              <h2 id="ah-hello">
                Good morning, Meera.
                <br />
                Three things need you.
              </h2>
              <NeedsYou items={needs} />
            </section>
            <section className="ah__night" aria-labelledby="ah-night">
              <h3 id="ah-night">While you were away</h3>
              <RunHistory
                label="Finished overnight"
                events={[
                  { id: "1", title: "Counted stock", detail: "3 items will run out within two weeks", time: "02:10", status: "done" },
                  { id: "2", title: "Compared supplier prices", detail: "Bagru is 8% cheaper than last month", time: "02:14", status: "done" },
                  { id: "3", title: "The reorder is waiting for you", detail: "Neev can’t spend money without your approval", time: "02:40", status: "waiting" },
                ]}
              />
            </section>
          </>
        )}
        <div className="ah__ask">
          <ChatComposer onSend={chat.send} busy={chat.status === "streaming"} onStop={chat.stop} attachments placeholder="Ask about orders, stock or customers" disclaimer="Neev can make mistakes. Answers are scripted in this example." />
        </div>
      </div>
    </AppShell>
  );
}
