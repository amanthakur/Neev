"use client";

import { english, useLabels, type Say } from "./labels.tsx";
// Voice hooks: the microphone, recording, speech to text and text to speech. They use only the
// browser; nothing is uploaded. Each one says plainly when a browser can't do something.
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

/* ---------- Microphone ---------- */

export type MicStatus = "idle" | "asking" | "on" | "blocked" | "unavailable" | "error";

export type MicrophoneOptions = {
  /** A device id from `devices`, to pick a microphone. */
  deviceId?: string;
};

export type Microphone = {
  status: MicStatus;
  /** What went wrong, in words people can act on. */
  error?: string;
  stream: MediaStream | null;
  /** For live levels and waveforms. Available while the mic is on. */
  analyser: AnalyserNode | null;
  /** Microphones on this device. Names appear after permission is given. */
  devices: MediaDeviceInfo[];
  /** Ask for the mic. Call this from a button press, never on page load. */
  start: () => Promise<MediaStream | null>;
  stop: () => void;
  muted: boolean;
  setMuted: (muted: boolean) => void;
};

/** Turns a getUserMedia error into a sentence that says what to do. */
export function micErrorMessage(e: unknown, tr: Say = english): { status: MicStatus; message: string } {
  const name = e instanceof DOMException ? e.name : "";
  if (name === "NotAllowedError" || name === "PermissionDeniedError")
    return { status: "blocked", message: tr("Microphone blocked. Allow it in your browser’s site settings, then try again.") };
  if (name === "NotFoundError" || name === "DevicesNotFoundError") return { status: "unavailable", message: tr("No microphone found. Connect one, or type instead.") };
  if (name === "NotReadableError" || name === "TrackStartError") return { status: "error", message: tr("Your microphone is busy in another app. Close it there and try again.") };
  if (name === "SecurityError") return { status: "unavailable", message: tr("The microphone only works on a secure (https) page.") };
  if (name === "OverconstrainedError") return { status: "error", message: tr("That microphone isn’t available. Choose another one in settings.") };
  return { status: "error", message: tr("The microphone couldn’t start. Try again, or type instead.") };
}

export function useMicrophone({ deviceId }: MicrophoneOptions = {}): Microphone {
  const tr = useLabels();
  const [status, setStatus] = useState<MicStatus>("idle");
  const [error, setError] = useState<string>();
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [muted, setMutedState] = useState(false);
  const ctx = useRef<AudioContext | null>(null);
  const live = useRef<MediaStream | null>(null);

  const stop = useCallback(() => {
    live.current?.getTracks().forEach((t) => t.stop());
    live.current = null;
    void ctx.current?.close();
    ctx.current = null;
    setStream(null);
    setAnalyser(null);
    setStatus((s) => (s === "on" || s === "asking" ? "idle" : s));
  }, []);

  const start = useCallback(async () => {
    if (live.current) return live.current;
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setStatus("unavailable");
      setError(tr("This browser can’t use a microphone. Try a recent Chrome, Edge, Safari or Firefox."));
      return null;
    }
    setStatus("asking");
    setError(undefined);
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        audio: { deviceId: deviceId ? { exact: deviceId } : undefined, echoCancellation: true, noiseSuppression: true },
      });
      live.current = s;
      setStream(s);
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AC) {
        const c = new AC();
        const node = c.createAnalyser();
        node.fftSize = 1024;
        node.smoothingTimeConstant = 0.6;
        c.createMediaStreamSource(s).connect(node);
        ctx.current = c;
        setAnalyser(node);
      }
      setStatus("on");
      navigator.mediaDevices
        .enumerateDevices()
        .then((d) => setDevices(d.filter((x) => x.kind === "audioinput")))
        .catch(() => {});
      return s;
    } catch (e) {
      const { status: st, message } = micErrorMessage(e, tr);
      setStatus(st);
      setError(message);
      return null;
    }
  }, [deviceId, tr]);

  const setMuted = useCallback((m: boolean) => {
    live.current?.getAudioTracks().forEach((t) => (t.enabled = !m));
    setMutedState(m);
  }, []);

  // Release the mic when the component goes away, so the browser's indicator turns off.
  useEffect(() => stop, [stop]);

  return { status, error, stream, analyser, devices, start, stop, muted, setMuted };
}

/** The loudness of an analyser right now, from 0 to 1. Call it inside requestAnimationFrame. */
export function readLevel(analyser: AnalyserNode, buffer?: Uint8Array<ArrayBuffer>): number {
  const data = buffer ?? new Uint8Array(analyser.fftSize);
  analyser.getByteTimeDomainData(data);
  let sum = 0;
  for (let i = 0; i < data.length; i++) {
    const v = (data[i] - 128) / 128;
    sum += v * v;
  }
  // RMS, lifted so ordinary speech reaches the middle of the range.
  return Math.min(1, Math.sqrt(sum / data.length) * 3.2);
}

/* ---------- Recorder ---------- */

const noSubscribe = () => () => {};

export type Recording = { blob: Blob; url: string; duration: number; mimeType: string };
export type RecorderState = "idle" | "recording" | "paused" | "stopped";

export type RecorderOptions = MicrophoneOptions & {
  /** Stops by itself after this many seconds. */
  maxSeconds?: number;
  onStop?: (recording: Recording) => void;
};

export type Recorder = {
  state: RecorderState;
  /** Seconds recorded so far, not counting pauses. */
  elapsed: number;
  recording: Recording | null;
  mic: Microphone;
  supported: boolean;
  start: () => Promise<void>;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  /** Throw away the recording and go back to idle. */
  discard: () => void;
};

const pickType = () => {
  if (typeof MediaRecorder === "undefined") return "";
  return ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg;codecs=opus", "audio/webm"].find((t) => MediaRecorder.isTypeSupported?.(t)) ?? "";
};

export function useRecorder({ maxSeconds = 300, onStop, ...micOptions }: RecorderOptions = {}): Recorder {
  const mic = useMicrophone(micOptions);
  const [state, setState] = useState<RecorderState>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [recording, setRecording] = useState<Recording | null>(null);
  const rec = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const clock = useRef({ total: 0, since: 0, timer: 0 as unknown as ReturnType<typeof setInterval> });
  const onStopRef = useRef(onStop);
  useEffect(() => {
    onStopRef.current = onStop;
  });
  // Read after the page loads, so the server's HTML and the browser's first render agree.
  const supported = useSyncExternalStore(
    noSubscribe,
    () => typeof MediaRecorder !== "undefined",
    () => true,
  );

  const now = () => clock.current.total + (clock.current.since ? (performance.now() - clock.current.since) / 1000 : 0);
  const tick = useCallback(() => setElapsed(now()), []);

  const stop = useCallback(() => {
    const r = rec.current;
    if (r && r.state !== "inactive") r.stop();
  }, []);

  const start = useCallback(async () => {
    if (!supported) return;
    const s = await mic.start();
    if (!s) return;
    if (recording) URL.revokeObjectURL(recording.url);
    setRecording(null);
    chunks.current = [];
    const type = pickType();
    const r = new MediaRecorder(s, type ? { mimeType: type } : undefined);
    r.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
    r.onstop = () => {
      clearInterval(clock.current.timer);
      const duration = now();
      clock.current = { total: 0, since: 0, timer: clock.current.timer };
      const blob = new Blob(chunks.current, { type: r.mimeType || type || "audio/webm" });
      const out = { blob, url: URL.createObjectURL(blob), duration, mimeType: blob.type };
      setRecording(out);
      setElapsed(duration);
      setState("stopped");
      mic.stop();
      onStopRef.current?.(out);
    };
    rec.current = r;
    r.start(250);
    clock.current = { total: 0, since: performance.now(), timer: setInterval(() => (now() >= maxSeconds ? stop() : tick()), 200) };
    setElapsed(0);
    setState("recording");
  }, [mic, recording, maxSeconds, stop, supported, tick]);

  const pause = useCallback(() => {
    const r = rec.current;
    if (r?.state !== "recording") return;
    r.pause();
    clock.current.total = now();
    clock.current.since = 0;
    setState("paused");
  }, []);
  const resume = useCallback(() => {
    const r = rec.current;
    if (r?.state !== "paused") return;
    r.resume();
    clock.current.since = performance.now();
    setState("recording");
  }, []);
  const discard = useCallback(() => {
    if (rec.current && rec.current.state !== "inactive") {
      rec.current.onstop = null;
      rec.current.stop();
    }
    clearInterval(clock.current.timer);
    mic.stop();
    if (recording) URL.revokeObjectURL(recording.url);
    setRecording(null);
    setElapsed(0);
    setState("idle");
  }, [mic, recording]);

  useEffect(() => () => clearInterval(clock.current.timer), []);

  return { state, elapsed, recording, mic, supported, start, pause, resume, stop, discard };
}

/** Loudness peaks of a recording, from 0 to 1, for drawing its waveform. */
export async function getPeaks(blob: Blob, count = 64): Promise<number[]> {
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return Array(count).fill(0.3);
  const c = new AC();
  try {
    const audio = await c.decodeAudioData(await blob.arrayBuffer());
    const data = audio.getChannelData(0);
    const step = Math.max(1, Math.floor(data.length / count));
    const peaks = Array.from({ length: count }, (_, i) => {
      let max = 0;
      for (let j = i * step; j < Math.min(data.length, (i + 1) * step); j++) max = Math.max(max, Math.abs(data[j]));
      return max;
    });
    const top = Math.max(0.05, ...peaks);
    return peaks.map((p) => p / top);
  } catch {
    return Array(count).fill(0.3);
  } finally {
    void c.close();
  }
}

/** "1:05" from seconds, for recordings and players. */
export const formatClock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/* ---------- Speech to text ---------- */

type SR = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};
const getSR = (): (new () => SR) | undefined =>
  typeof window === "undefined" ? undefined : ((window as unknown as { SpeechRecognition?: new () => SR }).SpeechRecognition ?? (window as unknown as { webkitSpeechRecognition?: new () => SR }).webkitSpeechRecognition);

export type SpeechToTextOptions = {
  /** A language code like "en-IN" or "hi-IN". */
  lang?: string;
  /** Keep listening after a pause. */
  continuous?: boolean;
  /** Called with each finished phrase. */
  onFinal?: (text: string) => void;
  /** Called as soon as speech starts, so a speaking agent can stop and listen. */
  onSpeechStart?: () => void;
};

export type SpeechToText = {
  supported: boolean;
  listening: boolean;
  /** What's being said right now, before it's final. */
  interim: string;
  error?: string;
  start: () => void;
  stop: () => void;
};

export function useSpeechToText({ lang = "en-IN", continuous = true, onFinal, onSpeechStart }: SpeechToTextOptions = {}): SpeechToText {
  const tr = useLabels();
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<string>();
  const sr = useRef<SR | null>(null);
  const wanted = useRef(false);
  const cb = useRef({ onFinal, onSpeechStart });
  useEffect(() => {
    cb.current = { onFinal, onSpeechStart };
  });
  const [supported, setSupported] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSupported(!!getSR());
  }, []);

  const stop = useCallback(() => {
    wanted.current = false;
    sr.current?.stop();
    setListening(false);
    setInterim("");
  }, []);

  const start = useCallback(() => {
    const Ctor = getSR();
    if (!Ctor) return setError(tr("This browser can’t turn speech into text. Try Chrome, Edge or Safari, or type instead."));
    setError(undefined);
    const r = new Ctor();
    r.lang = lang;
    r.continuous = continuous;
    r.interimResults = true;
    let heard = false;
    r.onresult = (e) => {
      if (!heard) {
        heard = true;
        cb.current.onSpeechStart?.();
      }
      let partial = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) {
          const text = res[0].transcript.trim();
          if (text) cb.current.onFinal?.(text);
          heard = false;
        } else partial += res[0].transcript;
      }
      setInterim(partial);
    };
    r.onerror = (e) => {
      if (e.error === "no-speech" || e.error === "aborted") return;
      setError(
        e.error === "not-allowed" || e.error === "service-not-allowed"
          ? tr("Microphone blocked. Allow it in your browser’s site settings, then try again.")
          : e.error === "network"
            ? tr("Speech to text needs an internet connection in this browser.")
            : tr("Listening stopped. Press Talk to try again."),
      );
      wanted.current = false;
    };
    // Browsers stop listening after a while; start again while people still want it.
    r.onend = () => {
      if (wanted.current) {
        try {
          r.start();
          return;
        } catch {
          /* fall through */
        }
      }
      setListening(false);
      setInterim("");
    };
    sr.current = r;
    wanted.current = true;
    r.start();
    setListening(true);
  }, [lang, continuous, tr]);

  useEffect(
    () => () => {
      wanted.current = false;
      sr.current?.abort();
    },
    [],
  );

  return { supported, listening, interim, error, start, stop };
}

/* ---------- Text to speech ---------- */

export type TextToSpeechOptions = { lang?: string; rate?: number; voice?: string };
export type TextToSpeech = {
  supported: boolean;
  speaking: boolean;
  voices: SpeechSynthesisVoice[];
  /** Speak, calling onWord with the character index of each word as it's said. */
  speak: (text: string, handlers?: { onWord?: (charIndex: number) => void; onEnd?: () => void }) => void;
  /** Stop speaking now, as when people start talking over it. */
  cancel: () => void;
};

export function useTextToSpeech({ lang = "en-IN", rate = 1, voice }: TextToSpeechOptions = {}): TextToSpeech {
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  useEffect(() => {
    if (typeof speechSynthesis === "undefined") return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSupported(true);
    const read = () => setVoices(speechSynthesis.getVoices());
    read();
    speechSynthesis.addEventListener("voiceschanged", read);
    return () => {
      speechSynthesis.removeEventListener("voiceschanged", read);
      speechSynthesis.cancel();
    };
  }, []);

  const cancel = useCallback(() => {
    if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  const speak = useCallback<TextToSpeech["speak"]>(
    (text, handlers = {}) => {
      if (typeof speechSynthesis === "undefined") {
        handlers.onEnd?.();
        return;
      }
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      u.rate = rate;
      const all = speechSynthesis.getVoices();
      const v = all.find((x) => x.name === voice) ?? all.find((x) => x.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));
      if (v) u.voice = v;
      u.onboundary = (e) => e.name === "word" && handlers.onWord?.(e.charIndex);
      u.onend = u.onerror = () => {
        setSpeaking(false);
        handlers.onEnd?.();
      };
      setSpeaking(true);
      speechSynthesis.speak(u);
    },
    [lang, rate, voice],
  );

  return { supported, speaking, voices, speak, cancel };
}
