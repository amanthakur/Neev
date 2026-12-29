"use client";

// Talking to Neev. It listens, answers aloud and shows the words. Without a microphone, or in a
// browser that can't turn speech into text, people type and Neev still answers.
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button, Input, VoiceOrb, useMicrophone, useSpeechToText, useTextToSpeech, type ChatMessage, type VoiceState } from "@amanthakur/neev";
import { SAY, spoken } from "./data";

let count = 0;
const say = (role: "user" | "assistant", content: string): ChatMessage => ({ id: `talk-${++count}`, role, content, status: "done" });

export function Talk({ onEnd }: { onEnd: (messages: ChatMessage[]) => void }) {
  const box = useRef<HTMLDialogElement>(null);
  const mic = useMicrophone();
  const voice = useTextToSpeech({ lang: "en-IN" });
  const [phase, setPhase] = useState<VoiceState>("idle");
  const [words, setWords] = useState<{ who: "you" | "neev"; text: string; upTo: number } | null>(null);
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState("");
  const kept = useRef<ChatMessage[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const muted = useRef(false);

  const listen = useSpeechToText({ lang: "en-IN", onFinal: (text) => hear(text) });
  const canListen = listen.supported && mic.status === "on";

  const hush = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    voice.cancel();
  };
  const rest = () => {
    if (muted.current) return setPhase("muted");
    setPhase(canListen ? "listening" : "idle");
    if (canListen) listen.start();
  };
  const speak = (text: string) => {
    setPhase("speaking");
    setWords({ who: "neev", text, upTo: 0 });
    const done = () => {
      setWords({ who: "neev", text, upTo: text.length });
      rest();
    };
    if (voice.supported && voice.voices.length) return voice.speak(text, { onWord: (i) => setWords({ who: "neev", text, upTo: i }), onEnd: done });
    // No voice on this device: the words appear at speaking pace.
    let at = 0;
    const all = text.split(" ");
    all.forEach((w, i) => {
      at += w.length + 1;
      const upTo = at;
      timers.current.push(setTimeout(() => (i === all.length - 1 ? done() : setWords({ who: "neev", text, upTo })), (i + 1) * 240));
    });
  };
  // Neev stops listening while it thinks and speaks, so it never hears itself.
  const hear = (text: string) => {
    const q = text.trim();
    if (!q) return;
    hush();
    listen.stop();
    kept.current.push(say("user", q));
    setWords({ who: "you", text: q, upTo: q.length });
    setPhase("thinking");
    timers.current.push(
      setTimeout(() => {
        const a = spoken(q);
        kept.current.push(say("assistant", a));
        speak(a);
      }, 800),
    );
  };

  useEffect(() => {
    const d = box.current;
    if (d && !d.open) d.showModal();
    // People just asked to talk, so this is the moment to ask for the microphone.
    void mic.start().then((ok) => {
      if (!ok) return setTyping(true);
      if (!listen.supported) return setTyping(true);
      setPhase("listening");
      listen.start();
    });
    return () => {
      timers.current.forEach(clearTimeout);
    };
    // Once, when it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const end = () => {
    hush();
    listen.stop();
    mic.stop();
    onEnd(kept.current);
  };
  const mute = () => {
    muted.current = !muted.current;
    mic.setMuted(muted.current);
    if (muted.current) listen.stop();
    if (phase !== "speaking" && phase !== "thinking") rest();
  };
  const send = (e: FormEvent) => {
    e.preventDefault();
    hear(draft);
    setDraft("");
  };

  const status = mic.status === "asking" ? "Allow the microphone to start" : { off: "", idle: "Type, or pick something to say", listening: "Listening", thinking: "Thinking", speaking: "Speaking", muted: "Microphone off" }[phase];
  const text = phase === "listening" && listen.interim ? { who: "you", text: listen.interim, upTo: listen.interim.length } : words;

  return (
    <dialog
      ref={box}
      className="nat-talk"
      aria-label="Talk to Neev"
      onCancel={(e) => {
        e.preventDefault();
        end();
      }}
    >
      <span className="nat-talk__door" data-phase={phase} aria-hidden="true" />
      <div className="nat-talk__stage">
        <VoiceOrb state={phase} analyser={phase === "listening" ? mic.analyser : null} size="lg" name="Neev" />
        <p className="nat-talk__status" role="status">
          {status}
        </p>
        <p className="nat-talk__words" data-who={text?.who}>
          {text ? (
            <>
              <span>{text.text.slice(0, text.upTo)}</span>
              {text.text.slice(text.upTo)}
            </>
          ) : (
            "Ask me something."
          )}
        </p>
        {!words && (
          <ul className="nat-talk__say" aria-label="Things to say">
            {SAY.map((s) => (
              <li key={s}>
                <Button size="sm" className="nat-pill" onClick={() => hear(s)}>
                  {s}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="nat-talk__foot">
        {mic.error && (
          <p className="nat-talk__note" role="alert">
            {mic.error}
          </p>
        )}
        {!mic.error && typing && !listen.supported && <p className="nat-talk__note">This browser can’t turn speech into words, so type here. Neev still answers aloud.</p>}
        {typing && (
          <form onSubmit={send}>
            <Input aria-label="Type to Neev" placeholder="Type to Neev" value={draft} onChange={(e) => setDraft(e.target.value)} />
            <Button type="submit" icon="arrow-up" aria-label="Send" disabled={!draft.trim()} />
          </form>
        )}
        <div className="nat-talk__buttons">
          {mic.status === "on" && (
            <Button size="lg" icon={mic.muted ? "mic" : "mic-off"} onClick={mute}>
              {mic.muted ? "Unmute" : "Mute"}
            </Button>
          )}
          {phase === "speaking" ? (
            <Button size="lg" icon="stop" onClick={() => (hush(), rest())}>
              Stop speaking
            </Button>
          ) : (
            <Button size="lg" icon="keyboard" aria-expanded={typing} onClick={() => setTyping(!typing)}>
              {typing ? "Hide keyboard" : "Type"}
            </Button>
          )}
          <Button size="lg" variant="primary" onClick={end}>
            End
          </Button>
        </div>
      </div>
    </dialog>
  );
}
