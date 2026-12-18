"use client";

// The smallest complete AI chat: one file to copy and point at your own model.
// Replace `respond` with a call to your API; everything else stays.
import { useState } from "react";
import { ChatComposer, ChatThread, ComposerPanel, ComposerTool, ModelPicker, PromptSuggestions, ThemeToggle, createMockResponder, useChat, type Responder } from "neev";
import "./chat-starter.css";

const MODELS = [
  { id: "fast", label: "Neev Fast", description: "Quick answers for everyday questions" },
  { id: "deep", label: "Neev Deep", description: "Thinks first. Better for numbers and plans", badge: "Slower" },
];

const mock = createMockResponder(
  {
    text: "Here’s a first draft:\n\n**Hand-block printed kantha quilt.** Layered cotton, stitched by hand in Jaipur, printed with natural indigo. Every piece is slightly different, because each block is pressed by hand.\n\nWant it shorter for the marketplace listing?",
  },
  { speed: 18 },
);

export function ChatStarter() {
  const [model, setModel] = useState("fast");
  const [web, setWeb] = useState(false);
  const [showTip, setShowTip] = useState(true);
  // Your responder gets the history and the options you pass, and streams text back.
  const respond: Responder = (messages, options) => mock(messages, options);
  const chat = useChat({ respond });
  const empty = chat.messages.length === 0;

  return (
    <div className="starter">
      <header className="starter__bar">
        <strong>Neev</strong>
        <ModelPicker models={MODELS} value={model} onChange={setModel} />
        <span className="starter__spacer" />
        <ThemeToggle />
      </header>
      <main className="starter__main">
        {empty ? (
          <div className="starter__hello">
            <h1>What are we writing today?</h1>
            <PromptSuggestions
              layout="chips"
              onPick={chat.send}
              suggestions={[
                { prompt: "Write a product description for the kantha quilt", label: "Describe the kantha quilt", icon: "pen" },
                { prompt: "Draft a reply to a customer whose order is late", label: "Reply to a late order", icon: "mail" },
                { prompt: "Summarise this week’s orders", label: "Summarise the week", icon: "chart" },
              ]}
            />
          </div>
        ) : (
          <ChatThread messages={chat.messages} activity={chat.activity} onRetry={chat.retry} onEdit={chat.edit} onFeedback={chat.setFeedback} />
        )}
      </main>
      <footer className="starter__foot">
        {showTip && (
          <ComposerPanel title="Tip" icon="info" onClose={() => setShowTip(false)}>
            Drop a file onto the box, or use the paperclip, to ask about it. <kbd>Shift</kbd> + <kbd>Enter</kbd> starts a new line.
          </ComposerPanel>
        )}
        <ChatComposer
          onSend={chat.send}
          busy={chat.status === "streaming"}
          onStop={chat.stop}
          attachments
          placeholder="Message Neev"
          tools={<ComposerTool label="Web search" icon="globe" pressed={web} onPressedChange={setWeb} />}
          disclaimer="Neev can make mistakes. Check facts and numbers."
          autoFocus
        />
      </footer>
    </div>
  );
}
