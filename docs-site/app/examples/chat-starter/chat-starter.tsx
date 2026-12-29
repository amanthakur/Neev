"use client";

// The smallest complete AI chat: one file to copy and point at your own model.
// Replace `respond` with a call to your API; everything else stays.
import { NeevWordmark, NeevIcon, NeevCharacter, AskComposer, ChatThread, PromptSuggestions, ThemeToggle, createMockResponder, useChat, type Mention, type Responder } from "@amanthakur/neev";
import "./chat-starter.css";

const MODELS = [
  { id: "fast", label: "Neev Fast", description: "Quick answers for everyday questions" },
  { id: "deep", label: "Neev Deep", description: "Thinks first. Better for numbers and plans", badge: "Slower" },
];

const TOOLS = [
  { id: "web", label: "Search the web", icon: "globe" as const },
  { id: "think", label: "Think longer", icon: "clock" as const },
];
// What “@” offers. Load these from your own data.
const MENTIONS: Mention[] = [
  { id: "quilt", label: "Kantha quilt", meta: "Product", icon: "tag" },
  { id: "o-2291", label: "Order 2291", meta: "Kabir Mehta", icon: "box" },
  { id: "week", label: "This week’s orders", meta: "38 orders", icon: "table" },
];

const mock = createMockResponder(
  {
    text: "Here’s a first draft:\n\n**Hand-block printed kantha quilt.** Layered cotton, stitched by hand in Jaipur, printed with natural indigo. Every piece is slightly different, because each block is pressed by hand.\n\nWant it shorter for the marketplace listing?",
  },
  { speed: 18 },
);

export function ChatStarter() {
  // Your responder gets the history and the options you pass, and streams text back.
  const respond: Responder = (messages, options) => mock(messages, options);
  const chat = useChat({ respond });
  const empty = chat.messages.length === 0;

  return (
    <div className="starter">
      <header className="starter__bar">
        <NeevIcon size={28} />
        <NeevWordmark size={14} />
        <span className="starter__spacer" />
        <ThemeToggle />
      </header>
      <main className="starter__main">
        {empty ? (
          <div className="starter__hello">
            <NeevCharacter kind="round" look="pointer" size={88} className="starter__face" />
            <h1>What are we writing today?</h1>
            <PromptSuggestions
              layout="chips"
              onPick={chat.send}
              suggestions={[
                { prompt: "Write a product description for the kantha quilt", label: "Describe the kantha quilt" },
                { prompt: "Draft a reply to a customer whose order is late", label: "Reply to a late order" },
                { prompt: "Summarise this week’s orders", label: "Summarise the week" },
              ]}
            />
          </div>
        ) : (
          <ChatThread messages={chat.messages} activity={chat.activity} onRetry={chat.retry} onEdit={chat.edit} onFeedback={chat.setFeedback} />
        )}
      </main>
      <footer className="starter__foot">
        <AskComposer
          // `extras` also has the model, the tools that are on, and any files or recordings.
          onSend={(text, extras) => chat.send(text, [...extras.mentions.map((m) => ({ id: m.id, name: m.label, icon: m.icon })), ...extras.files])}
          busy={chat.status === "streaming"}
          onStop={chat.stop}
          mentions={MENTIONS}
          models={MODELS}
          tools={TOOLS}
          attachments
          voice
          placeholder="Message Neev. Type @ to add something."
          disclaimer="Neev can make mistakes. Check facts and numbers."
          autoFocus
        />
      </footer>
    </div>
  );
}
