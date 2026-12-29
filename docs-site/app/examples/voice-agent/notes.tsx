"use client";

// Voice notes: record a message with a live transcript, listen back, then send it to Neev.
import { useEffect, useRef, useState } from "react";
import { AudioMessage, Button, Switch, Waveform, formatClock, useRecorder, useSpeechToText, useTextToSpeech, type Recording } from "@amanthakur/neev";
import { recordings, replyTo } from "./data";
import type { VoiceSettings } from "./voice-agent";

type Note = { id: string; who: "you" | "agent"; text: string; src?: string; duration?: number };

export function Notes({ settings, onMic, onSaved }: { settings: VoiceSettings; onMic: (on: boolean) => void; onSaved: () => void }) {
  const [said, setSaid] = useState<string[]>([]);
  const rec = useRecorder({ deviceId: settings.deviceId, maxSeconds: 120 });
  const stt = useSpeechToText({ lang: settings.lang, onFinal: (t) => setSaid((s) => [...s, t]) });
  const tts = useTextToSpeech({ lang: settings.lang, rate: settings.rate, voice: settings.voice });
  const [thread, setThread] = useState<Note[]>([]);
  const [keep, setKeep] = useState(true);
  const urls = useRef<string[]>([]);

  useEffect(() => onMic(rec.mic.status === "on"), [rec.mic.status, onMic]);
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);

  const start = async () => {
    setSaid([]);
    await rec.start();
    if (stt.supported) stt.start();
  };
  const stop = () => {
    rec.stop();
    stt.stop();
  };
  const transcript = [...said, stt.interim].filter(Boolean).join(" ");

  const send = async (r: Recording) => {
    const text = said.join(" ").trim();
    const nid = Math.random().toString(36).slice(2);
    // A copy of the audio that stays valid after the recorder lets go of its own.
    const src = URL.createObjectURL(r.blob);
    urls.current.push(src);
    setThread((t) => [...t, { id: nid, who: "you", text: text || "(No transcript)", src, duration: r.duration }]);
    if (keep) {
      await recordings.put({ id: nid, name: text ? text.slice(0, 40) : `Voice note, ${new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`, at: Date.now(), duration: r.duration, type: r.mimeType, blob: r.blob, transcript: text || undefined });
      onSaved();
    }
    rec.discard();
    setSaid([]);
    const answer = text ? replyTo(text) : "I got your voice note, but couldn’t make out the words in this browser. Could you type the question?";
    setTimeout(() => setThread((t) => [...t, { id: nid + "r", who: "agent", text: answer }]), 600);
  };

  return (
    <div className="va-notes">
      <section className="va-thread" aria-label="Voice notes with Neev">
        {thread.length === 0 ? (
          <p className="va-muted">Record a voice note below. Neev replies in text, and you can have it read aloud.</p>
        ) : (
          <ol className="va-thread__list">
            {thread.map((n) =>
              n.who === "you" ? (
                <li key={n.id} data-who="you">
                  <AudioMessage src={n.src!} duration={n.duration} transcript={n.text} label="Your voice note" />
                </li>
              ) : (
                <li key={n.id} data-who="agent">
                  <p>{n.text}</p>
                  <Button size="sm" variant="ghost" icon="speaker" onClick={() => (tts.speaking ? tts.cancel() : tts.speak(n.text))} disabled={!tts.supported}>
                    {tts.speaking ? "Stop reading" : "Read aloud"}
                  </Button>
                </li>
              ),
            )}
          </ol>
        )}
      </section>

      <section className="va-composer" aria-label="Record a voice note" data-state={rec.state}>
        {rec.state === "idle" && (
          <div className="va-composer__row">
            <Button variant="primary" size="lg" icon="mic" onClick={() => void start()} disabled={!rec.supported || rec.mic.status === "asking"}>
              Record a voice note
            </Button>
            <Switch label="Save to Recordings" checked={keep} onCheckedChange={setKeep} />
          </div>
        )}
        {(rec.state === "recording" || rec.state === "paused") && (
          <>
            <div className="va-composer__live">
              <span className="va-rec" role="status">
                <span className="va-dot" aria-hidden="true" /> {rec.state === "paused" ? "Paused" : "Recording"}
              </span>
              <Waveform analyser={rec.state === "recording" ? rec.mic.analyser : null} />
              <span className="va-time">{formatClock(rec.elapsed)}</span>
            </div>
            <p className="va-live-text" aria-live="off">
              {transcript || (stt.supported ? "Your words will appear here as you speak." : "This browser can’t show words as you speak. The audio still records.")}
            </p>
            <div className="va-composer__row">
              {rec.state === "recording" ? (
                <Button icon="pause" onClick={() => (rec.pause(), stt.stop())}>
                  Pause
                </Button>
              ) : (
                <Button icon="mic" onClick={() => (rec.resume(), stt.supported && stt.start())}>
                  Resume
                </Button>
              )}
              <Button variant="primary" icon="stop" onClick={stop}>
                Stop
              </Button>
              <Button variant="ghost" onClick={() => (stt.stop(), rec.discard(), setSaid([]))}>
                Cancel
              </Button>
            </div>
          </>
        )}
        {rec.state === "stopped" && rec.recording && (
          <>
            <AudioMessage src={rec.recording.url} duration={rec.recording.duration} transcript={said.join(" ") || undefined} label="Your recording" />
            <div className="va-composer__row">
              <Button variant="primary" icon="send" onClick={() => void send(rec.recording!)}>
                Send to Neev
              </Button>
              <Button variant="ghost" icon="trash" onClick={() => (rec.discard(), setSaid([]))}>
                Discard
              </Button>
            </div>
          </>
        )}
        {rec.mic.error && <p className="va-notice" data-tone="danger" role="alert">{rec.mic.error}</p>}
      </section>
    </div>
  );
}
