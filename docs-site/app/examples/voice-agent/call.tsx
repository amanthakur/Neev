"use client";

// The call: talk to Neev hands-free or by holding a button, see live captions, interrupt it by
// speaking, or type instead. Replies are scripted; nothing is uploaded by this page.
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Button,
  Input,
  PushToTalk,
  SegmentedControl,
  VoiceOrb,
  useMicrophone,
  useSpeechToText,
  useTextToSpeech,
  type VoiceState,
} from "@amanthakur/neev";
import { SUGGESTIONS, replyTo, type Turn } from "./data";
import type { VoiceSettings } from "./voice-agent";

const id = () => Math.random().toString(36).slice(2, 9);

export function Call({ settings, turns, setTurns, onMic }: { settings: VoiceSettings; turns: Turn[]; setTurns: (fn: (t: Turn[]) => Turn[]) => void; onMic: (on: boolean) => void }) {
  const mic = useMicrophone({ deviceId: settings.deviceId });
  const tts = useTextToSpeech({ lang: settings.lang, rate: settings.rate, voice: settings.voice });
  const [phase, setPhase] = useState<VoiceState>("off");
  const [mode, setMode] = useState<"hands-free" | "hold">("hands-free");
  const [holding, setHolding] = useState(false);
  const [caption, setCaption] = useState<{ text: string; upTo: number } | null>(null);
  const [typingChoice, setTyping] = useState<boolean | null>(null);
  const [draft, setDraft] = useState("");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const live = useRef({ phase, callOn: false, mode });
  useEffect(() => {
    live.current.phase = phase;
    live.current.mode = mode;
  });

  const stt = useSpeechToText({
    lang: settings.lang,
    onFinal: (text) => hear(text, false),
    // People talk over the agent: it stops and listens, as a person would.
    onSpeechStart: () => {
      if (live.current.phase === "speaking") interrupt();
    },
  });

  useEffect(() => onMic(mic.status === "on"), [mic.status, onMic]);
  // Without speech to text, the keyboard is open from the start.
  const typing = typingChoice ?? !stt.supported;

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  const resting = (): VoiceState => (!live.current.callOn ? "off" : mic.muted ? "muted" : live.current.mode === "hands-free" ? "listening" : "idle");

  const speak = (text: string) => {
    setPhase("speaking");
    setCaption({ text, upTo: 0 });
    const done = () => {
      setCaption((c) => (c ? { ...c, upTo: c.text.length } : c));
      setPhase(resting());
    };
    if (tts.supported && settings.voice !== "off") {
      tts.speak(text, { onWord: (i) => setCaption({ text, upTo: i }), onEnd: done });
    } else {
      // No voice here: reveal the words at speaking pace so the captions still follow along.
      const words = text.split(" ");
      let at = 0;
      words.forEach((w, i) =>
        timers.current.push(
          setTimeout(() => {
            at += w.length + 1;
            setCaption({ text, upTo: at });
            if (i === words.length - 1) done();
          }, (i + 1) * (260 / settings.rate)),
        ),
      );
    }
  };

  const interrupt = () => {
    tts.cancel();
    clearTimers();
    setTurns((t) => {
      const last = t.at(-1);
      return last?.who === "agent" ? [...t.slice(0, -1), { ...last, interrupted: true }] : t;
    });
    setCaption(null);
    setPhase("listening");
  };

  const hear = (text: string, typed: boolean) => {
    if (!text.trim()) return;
    const asked = performance.now();
    setTurns((t) => [...t, { id: id(), who: "you", text: text.trim(), at: Date.now(), typed }]);
    setPhase("thinking");
    setCaption(null);
    timers.current.push(
      setTimeout(() => {
        const answer = replyTo(text);
        setTurns((t) => [...t, { id: id(), who: "agent", text: answer, at: Date.now(), ms: Math.round(performance.now() - asked) }]);
        speak(answer);
      }, 650),
    );
  };

  const start = async () => {
    const s = await mic.start();
    if (!s) return;
    live.current.callOn = true;
    if (mode === "hands-free" && stt.supported) stt.start();
    speak("Hi, I’m Neev. Ask me about your sales, stock or orders.");
  };
  const end = () => {
    live.current.callOn = false;
    clearTimers();
    stt.stop();
    tts.cancel();
    mic.stop();
    setCaption(null);
    setHolding(false);
    setPhase("off");
  };
  const toggleMute = () => {
    const m = !mic.muted;
    mic.setMuted(m);
    if (m) stt.stop();
    else if (mode === "hands-free" && stt.supported) stt.start();
    if (phase !== "speaking" && phase !== "thinking") setPhase(m ? "muted" : mode === "hands-free" ? "listening" : "idle");
  };
  const changeMode = (m: "hands-free" | "hold") => {
    setMode(m);
    live.current.mode = m;
    if (!live.current.callOn) return;
    if (m === "hands-free" && stt.supported && !mic.muted) {
      stt.start();
      if (phase === "idle") setPhase("listening");
    } else {
      stt.stop();
      if (phase === "listening") setPhase("idle");
    }
  };
  const send = (e: FormEvent) => {
    e.preventDefault();
    if (phase === "speaking") interrupt();
    hear(draft, true);
    setDraft("");
  };

  useEffect(
    () => () => {
      clearTimers();
    },
    [],
  );

  const on = phase !== "off";
  const status = {
    off: "Start a call to talk with Neev.",
    idle: "Hold the button to talk.",
    listening: stt.interim ? "" : "Listening. Go ahead.",
    thinking: "Thinking…",
    speaking: "Speaking. Start talking to interrupt.",
    muted: "You’re muted.",
  }[phase];

  return (
    <div className="va-call" data-talked={turns.length > 0 || undefined}>
      <section className="va-stage" aria-label="Call">
        <VoiceOrb state={phase} analyser={phase === "listening" ? mic.analyser : null} size="xl" name="Neev" />
        <p className="va-status" role="status">
          {status}
        </p>
        <div className="va-captions" aria-live="off">
          {phase === "listening" && stt.interim && <p className="va-caption va-caption--you">{stt.interim}</p>}
          {caption && (
            <p className="va-caption">
              <span className="va-caption__said">{caption.text.slice(0, caption.upTo)}</span>
              {caption.text.slice(caption.upTo)}
            </p>
          )}
        </div>
        {mic.error && <p className="va-notice" data-tone="danger" role="alert">{mic.error}</p>}
        {stt.error && on && <p className="va-notice" data-tone="warning" role="alert">{stt.error}</p>}
        {!stt.supported && <p className="va-notice" data-tone="info">This browser can’t turn speech into text, so type your questions. Neev still answers aloud.</p>}

        <div className="va-controls">
          {!on ? (
            <Button variant="primary" size="xl" icon="phone" onClick={() => void start()} loading={mic.status === "asking"}>
              Start talking
            </Button>
          ) : (
            <>
              <Button size="lg" icon={mic.muted ? "mic" : "mic-off"} onClick={toggleMute} aria-pressed={mic.muted}>
                {mic.muted ? "Unmute" : "Mute"}
              </Button>
              {mode === "hold" && stt.supported && (
                <PushToTalk
                  active={holding}
                  disabled={mic.muted}
                  onStart={() => {
                    if (phase === "speaking") interrupt();
                    setHolding(true);
                    setPhase("listening");
                    stt.start();
                  }}
                  onEnd={() => {
                    setHolding(false);
                    stt.stop();
                    setPhase((p) => (p === "listening" ? "idle" : p));
                  }}
                />
              )}
              <Button size="lg" variant="danger" icon="phone-off" onClick={end}>
                End
              </Button>
            </>
          )}
        </div>
        <div className="va-options">
          <SegmentedControl
            label="How to talk"
            size="sm"
            value={mode}
            onValueChange={(v) => changeMode(v as "hands-free" | "hold")}
            options={[
              { value: "hands-free", label: "Hands-free" },
              { value: "hold", label: "Hold to talk" },
            ]}
          />
          <Button size="sm" variant="ghost" icon="keyboard" aria-expanded={typing} onClick={() => setTyping(!typing)}>
            {typing ? "Hide keyboard" : "Type instead"}
          </Button>
        </div>
        {mode === "hands-free" && on && <p className="va-hint">Using speakers? Headphones stop Neev from hearing itself.</p>}
        {typing && (
          <form className="va-type" onSubmit={send}>
            <Input aria-label="Type to Neev" placeholder="Ask about sales, stock or orders" value={draft} onChange={(e) => setDraft(e.target.value)} />
            <Button type="submit" icon="send" disabled={!draft.trim()}>
              Send
            </Button>
          </form>
        )}
        {turns.length === 0 && (
          <div className="va-suggest" aria-label="Try asking">
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" onClick={() => (phase === "speaking" && interrupt(), hear(s, true))}>
                {s}
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="va-transcript" aria-label="Transcript">
        <header>
          <h2>Transcript</h2>
          {turns.length > 0 && (
            <Button size="sm" variant="ghost" onClick={() => setTurns(() => [])}>
              Clear
            </Button>
          )}
        </header>
        {turns.length === 0 ? (
          <p className="va-muted">What you and Neev say appears here, so you can read it back.</p>
        ) : (
          <ol className="va-turns" role="log" aria-live="polite">
            {turns.map((t) => (
              <li key={t.id} data-who={t.who}>
                <span className="va-turns__who">{t.who === "you" ? "You" : "Neev"}</span>
                <p>{t.text}</p>
                <span className="va-turns__meta">
                  {new Date(t.at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                  {t.typed && ", typed"}
                  {t.ms !== undefined && `, answered in ${(t.ms / 1000).toFixed(1)}s`}
                  {t.interrupted && ", you interrupted"}
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
