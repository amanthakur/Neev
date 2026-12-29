"use client";

// Example stocks chat. Each chat plays once: the question types itself, Neev thinks, the answer
// arrives, then the cards draw in and the sources follow. Add #intro=off to open answered.
import { useEffect, useState } from "react";
import { AgentThinking, Button, ChatComposer, Message, ModelPicker, NavList, Select, ThemeToggle, type ChatMessage } from "@amanthakur/neev";
import { SCRIPTS, type Script } from "./data";
import "./stocks-chat.css";

type Phase = "typing" | "thinking" | "answering" | "cards" | "done";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function messagesFor(s: Script, phase: Phase, typed: number, written: number): ChatMessage[] {
  if (phase === "typing") return [];
  const answer: ChatMessage = {
    id: `${s.id}-a`,
    role: "assistant",
    content: phase === "thinking" ? "" : s.answer.slice(0, phase === "answering" ? written : undefined),
    status: phase === "done" ? "done" : "streaming",
    parts: phase === "cards" || phase === "done" ? s.parts : undefined,
    sources: phase === "done" ? s.sources : undefined,
  };
  return [{ id: `${s.id}-q`, role: "user", content: s.question.slice(0, typed) }, ...(phase === "thinking" ? [] : [answer])];
}

export function StocksChat() {
  const [chat, setChat] = useState(SCRIPTS[0]);
  const [phase, setPhase] = useState<Phase>("typing");
  const [typed, setTyped] = useState(0);
  const [written, setWritten] = useState(0);
  const [model, setModel] = useState("fast");
  const [run, setRun] = useState(0);
  const [started, setStarted] = useState(0);

  // Open a chat by its hash, and skip the playback with #intro=off or reduced motion.
  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    const found = SCRIPTS.find((s) => s.id === params.get("chat"));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (found) setChat(found);
    if (params.get("intro") === "off" || reduced()) {
      setPhase("done");
      setTyped(Infinity);
    }
  }, []);

  useEffect(() => {
    if (phase === "done") return;
    const step = () => {
      if (phase === "typing") {
        if (typed < chat.question.length) setTyped((t) => t + 1);
        else {
          setStarted(Date.now());
          setPhase("thinking");
        }
      } else if (phase === "thinking") setPhase("answering");
      else if (phase === "answering") {
        if (written < chat.answer.length) setWritten((w) => Math.min(chat.answer.length, w + 3));
        else setPhase("cards");
      } else if (phase === "cards") setPhase("done");
    };
    const t = setTimeout(step, phase === "typing" ? 28 : phase === "thinking" ? 1600 : phase === "answering" ? 24 : 1400);
    return () => clearTimeout(t);
  }, [phase, typed, written, chat, run]);

  const open = (s: Script, intro = true) => {
    setChat(s);
    setTyped(intro ? 0 : Infinity);
    setWritten(0);
    setPhase(intro ? "typing" : "done");
    setRun((r) => r + 1);
    history.replaceState(null, "", `#chat=${s.id}`);
  };

  const typing = phase === "typing";
  return (
    <div className="sc">
      <aside className="sc__side">
        <p className="sc__brand">Neev</p>
        <NavList
          label="Chats"
          items={[{ title: "Investing", items: SCRIPTS.map((s) => ({ label: s.title, icon: "trending-up" as const, current: s.id === chat.id, onClick: () => open(s) })) }]}
        />
        <div className="sc__theme">
          <ThemeToggle />
        </div>
      </aside>
      <main className="sc__main">
        <header className="sc__bar">
          <div className="sc__phone-pick">
            <Select size="sm" aria-label="Chat" value={chat.id} onChange={(e) => open(SCRIPTS.find((s) => s.id === e.target.value)!)}>
              {SCRIPTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </Select>
          </div>
          <h1 className="sc__title">{chat.title}</h1>
          <ModelPicker value={model} onChange={setModel} models={[{ id: "fast", label: "Neev Fast", description: "Quick answers" }, { id: "deep", label: "Neev Deep", description: "Reads more sources first" }]} />
          <Button size="sm" variant="ghost" icon="refresh" onClick={() => open(chat)} disabled={phase !== "done"}>
            Replay
          </Button>
        </header>
        <div className="sc__thread" aria-live="off">
          {messagesFor(chat, phase, typed, written).map((m) => (
            <Message key={m.id} message={m} assistantName="Neev" isLast={m.role === "assistant"} />
          ))}
        </div>
        <footer className="sc__foot">
          {phase === "thinking" && <AgentThinking label="Checking prices and news" variant="wave" startedAt={started} />}
          <ChatComposer
            onSend={() => open(chat)}
            busy={phase !== "done" && !typing}
            onStop={() => open(chat, false)}
            draft={typing ? chat.question.slice(0, typed) : ""}
            draftKey={typing ? typed : `idle-${run}`}
            placeholder="Ask about a share or the market"
            disclaimer="Demo data. Neev doesn't give investment advice."
          />
        </footer>
      </main>
    </div>
  );
}
