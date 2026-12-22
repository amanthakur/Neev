"use client";

// One composer, and the four shapes it takes. The first one is live: write in it, type @, drop a
// file on it, or record a note. Below, each shape is on its own so you can see and copy it.
import { useEffect, useState, type ReactNode } from "react";
import { AskComposer, Button, ChatThread, DropArea, RecordingBar, ThemeToggle, Toaster, toast, useChat } from "neev";
import { NeevMark } from "@/components/neev-mark";
import { MENTIONS, MODELS, NEXT, TOOLS, pack, respond } from "../_shell/ask-data";
import "./ai-composer.css";

const WAVE = Array.from({ length: 52 }, (_, i) => 0.16 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.31)) * 0.84).map((n) => Math.round(n * 100) / 100);

/** The recording bar without a microphone: only the clock runs. */
function StillRecording() {
  const [on, setOn] = useState(true);
  const [seconds, setSeconds] = useState(42);
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [on]);
  return (
    <div className="nv-ask__box ac__line">
      <RecordingBar state={on ? "recording" : "paused"} elapsed={seconds} peaks={WAVE} onPause={() => setOn(false)} onResume={() => setOn(true)} onCancel={() => (setOn(false), setSeconds(0))} onDone={() => (setOn(false), toast("Note kept"))} />
    </div>
  );
}

function Shape({ name, children, text }: { name: string; text: string; children: ReactNode }) {
  return (
    <section className="ac__shape" aria-label={name}>
      <div>{children}</div>
      <h3>{name}</h3>
      <p>{text}</p>
    </section>
  );
}

export function AiComposer() {
  const chat = useChat({ respond });
  const [busy, setBusy] = useState(true);
  const talking = chat.messages.length > 0;
  return (
    <div className="ac">
      <header className="ac__bar">
        <NeevMark size={28} />
        <strong>Neev</strong>
        <span />
        {talking && (
          <Button size="sm" variant="ghost" onClick={chat.clear}>
            New chat
          </Button>
        )}
        <ThemeToggle />
      </header>
      <main>
        <div className="ac__live" data-talking={talking || undefined}>
          {talking ? (
            <>
              <h1 className="nv-sr-only">Chat with Neev</h1>
              <ChatThread className="ac__thread" messages={chat.messages} activity={chat.activity} assistantName="Neev" onRetry={chat.retry} onEdit={chat.edit} onFeedback={chat.setFeedback} label="Chat with Neev" />
            </>
          ) : (
            <h1>Write it, drop it or say it.</h1>
          )}
          <AskComposer
            onSend={(text, extras) => chat.send(text, pack(extras))}
            busy={chat.status === "streaming"}
            onStop={chat.stop}
            mentions={MENTIONS}
            models={MODELS}
            defaultModel="deep"
            tools={TOOLS}
            defaultTools={["shop"]}
            defaultMentions={[MENTIONS[0]]}
            defaultText="write the order from this call"
            ideas={talking ? NEXT : []}
            attachments
            voice
            placeholder="Ask a follow-up. Type @ to add an order, file or call."
            disclaimer="Neev can make mistakes. Answers are scripted in this example."
          />
        </div>

        <section className="ac__shapes" aria-labelledby="ac-shapes">
          <header>
            <h2 id="ac-shapes">The same box, four shapes</h2>
            <p>What people were writing is kept while the box changes, and Escape always brings it back.</p>
          </header>
          <Shape name="Ready" text="Type @ to add a call, order or file. Pick the model and the tools for this message.">
            <AskComposer label="Message, ready example" onSend={() => toast("Sent. The live composer above answers.")} mentions={MENTIONS} models={MODELS} tools={TOOLS} attachments voice placeholder="Ask, or type @ to add something" defaultMentions={[MENTIONS[2]]} />
          </Shape>
          <Shape name="Working" text="Ideas for what to ask next take the place of the tools, and Send becomes Stop.">
            <AskComposer label="Message, working example" onSend={(t) => toast(`Sent “${t}”`)} busy={busy} onStop={() => (setBusy(false), toast("Stopped"))} ideas={NEXT} attachments voice placeholder="Ask a follow-up. Type @ to add something." />
          </Shape>
          <Shape name="Dropping" text="Hold a file anywhere over the page and the box becomes its doorway. Browse works too.">
            <div className="nv-ask__box">
              <DropArea onFiles={(f) => toast(f.length === 1 ? `${f[0].name} added` : `${f.length} files added`)} onLink={(l) => toast(`${l.label} added`)} />
            </div>
          </Shape>
          <Shape name="Recording" text="The line moves with your voice. Pause, cancel, or keep the note with your message.">
            <StillRecording />
          </Shape>
        </section>
      </main>
      <Toaster />
    </div>
  );
}
