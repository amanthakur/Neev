"use client";

// Example agent builder with a live preview. The preview's answers are scripted from the settings.
import { useEffect, useState } from "react";
import {
  AgentBuilder,
  AiMark,
  Button,
  ChatComposer,
  ChatThread,
  FileUploader,
  PromptSuggestions,
  ThemeToggle,
  createMockResponder,
  toast,
  Toaster,
  useChat,
  type AgentConfig,
  type UploadItem,
} from "@amanthakur/neev";
import "./agent-builder.css";

const MODELS = [
  { id: "fast", label: "Neev Fast: quick everyday answers" },
  { id: "deep", label: "Neev Thorough: slower, better at numbers" },
];
const TOOLS = [
  {
    id: "orders",
    label: "Read orders",
    description: "Look up orders, customers and refunds",
    icon: "bag" as const,
  },
  {
    id: "stock",
    label: "Read stock",
    description: "See what’s in stock and what’s low",
    icon: "box" as const,
  },
  {
    id: "web",
    label: "Search the web",
    description: "Look things up and cite pages",
    icon: "globe" as const,
  },
  {
    id: "email",
    label: "Draft emails",
    description: "Write drafts. It never sends them",
    icon: "mail" as const,
  },
];

// The preview reads the latest settings from here, so it always answers as the agent is set up now.
const live: { config: AgentConfig } = {
  config: {
    name: "",
    description: "",
    instructions: "",
    model: "fast",
    tools: [],
    starters: [],
  },
};

const respond = createMockResponder(
  (messages) => {
    const c = live.config;
    const q = messages[messages.length - 1].content.toLowerCase();
    const uses =
      c.tools.includes("stock") && /low|stock|reorder|indigo/.test(q);
    return {
      script: uses
        ? [
            {
              type: "part",
              part: {
                id: "t",
                kind: "tool",
                data: {
                  name: "Read stock",
                  status: "running",
                  icon: "box",
                  input: { below: "2 weeks of sales" },
                },
              },
            },
            { wait: 700 },
            {
              type: "part",
              part: {
                id: "t",
                kind: "tool",
                data: {
                  status: "done",
                  durationMs: 690,
                  output: {
                    low: ["Indigo dabu bedsheet: 6", "Kantha quilt: 3"],
                  },
                },
              },
            },
          ]
        : [],
      text: uses
        ? `Two things are low: **indigo dabu bedsheets** (6 left) and **kantha quilts** (3 left).${c.tools.includes("email") ? " Want me to draft a reorder email to the supplier?" : ""}`
        : !c.tools.includes("stock") && /low|stock/.test(q)
          ? "I can’t see stock with my current tools. Turn on “Read stock” and ask again."
          : `I’m ${c.name || "your agent"}. ${c.description || "Ask me something."}`,
    };
  },
  { speed: 14 },
);

export function AgentBuilderExample() {
  const [config, setConfig] = useState<AgentConfig>({
    name: "Stock helper",
    description: "Keeps an eye on stock and drafts reorders",
    instructions:
      "You help Neev Studio, a block-print workshop in Jaipur. Every morning, check what is running low and suggest reorders. Never place an order yourself. Keep answers short.",
    model: "fast",
    tools: ["stock", "email"],
    starters: ["What’s running low?", "Draft a reorder for indigo"],
  });
  const [files, setFiles] = useState<UploadItem[]>([
    {
      id: "k1",
      name: "supplier-price-list.pdf",
      size: 312_000,
      status: "done",
    },
  ]);
  useEffect(() => {
    live.config = config;
  }, [config]);

  const chat = useChat({ respond });

  return (
    <main className="ab">
      <section className="ab__form" aria-labelledby="ab-title">
        <header className="ab__head">
          <div>
            <h1 id="ab-title">Set up an agent</h1>
            <p>
              Changes show in the preview straight away. Save when it behaves
              the way you want.
            </p>
          </div>
          <ThemeToggle />
        </header>
        <AgentBuilder
          headingLevel={2}
          value={config}
          onChange={setConfig}
          models={MODELS}
          tools={TOOLS}
          knowledge={
            <FileUploader
              label="Knowledge files"
              files={files}
              accept=".pdf,.csv,.txt,.md"
              maxSize={10_000_000}
              hint="PDF, CSV or text, up to 10 MB. The agent reads these before it answers."
              onAdd={(list) =>
                setFiles((all) => [
                  ...all,
                  ...list.map((f, i) => ({
                    id: `${Date.now()}-${i}`,
                    name: f.name,
                    size: f.size,
                    status: "done" as const,
                  })),
                ])
              }
              onRemove={(id) =>
                setFiles((all) => all.filter((f) => f.id !== id))
              }
            />
          }
          onSave={() => toast.success(`${config.name} saved`)}
        />
      </section>

      <section className="ab__preview" aria-labelledby="ab-preview">
        <header className="ab__preview-head">
          <AiMark />
          <div>
            <h2 id="ab-preview">{config.name || "Untitled agent"}</h2>
            <p>Preview. Nothing here is saved.</p>
          </div>
          <Button
            size="sm"
            variant="ghost"
            icon="refresh"
            onClick={chat.clear}
            disabled={!chat.messages.length}
          >
            Restart
          </Button>
        </header>
        <ChatThread
          className="ab__thread"
          messages={chat.messages}
          activity={chat.activity}
          assistantName={config.name || "Agent"}
          label="Preview conversation"
          empty={
            <div className="ab__empty">
              <p>{config.description || "Try a starter, or ask anything."}</p>
              <PromptSuggestions
                suggestions={config.starters.map((s) => ({ prompt: s }))}
                onPick={(p) => chat.send(p)}
              />
            </div>
          }
        />
        <ChatComposer
          onSend={chat.send}
          busy={chat.status === "streaming"}
          onStop={chat.stop}
          placeholder={`Message ${config.name || "the agent"}`}
          disclaimer="Answers in this preview are scripted."
        />
      </section>
      <Toaster />
    </main>
  );
}
