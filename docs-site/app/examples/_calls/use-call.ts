"use client";

// The running call: the clock, who is speaking, what Lekha may hear, and your own camera and screen.
// The camera, microphone and screen are real and stay in this browser. The other people are a script.
import { useCallback, useEffect, useMemo, useReducer, useRef, useState, useSyncExternalStore } from "react";
import { useMicrophone } from "neev";
import { isPerson, makeCall, type Call, type CallKind } from "./scripts";
import type { PersonId } from "./people";

/** asking: nobody has answered yet. agreeing: the others are being asked. */
export type Rec = "asking" | "agreeing" | "on" | "paused" | "off";
type State = { t: number; wait: number; rec: Rec; agreed: number; since: number; heard: number[]; marks: number[] };
type Action = { do: "tick"; by: number } | { do: "rec"; to: Rec } | { do: "mark" } | { do: "restart" };
const FRESH: State = { t: 0, wait: 0, rec: "asking", agreed: 0, since: 0, heard: [], marks: [] };
const round = (n: number) => Math.round(n * 100) / 100;

const reducer = (call: Call) => (s: State, a: Action): State => {
  if (a.do === "restart") return FRESH;
  if (a.do === "rec") return { ...s, rec: a.to, agreed: 0, since: 0 };
  if (a.do === "mark") {
    // She may only keep what she was allowed to hear.
    if (s.rec !== "on") return s;
    const line = [...call.lines].reverse().find((l) => l.at <= s.t);
    return !line || s.marks.includes(line.n) ? s : { ...s, marks: [...s.marks, line.n], heard: s.heard.includes(line.n) ? s.heard : [...s.heard, line.n] };
  }
  let next = s;
  if (s.rec === "agreeing") {
    const since = round(s.since + a.by);
    const agreed = Math.min(call.people.length, Math.floor(since / 0.55));
    next = { ...next, since, agreed, rec: agreed === call.people.length && since > call.people.length * 0.55 + 0.5 ? "on" : "agreeing" };
  }
  // The talk waits for the answer about notes. The call's clock goes on.
  const stop = call.lines.find((l) => l.asks);
  if (stop && s.t >= stop.end && (s.rec === "asking" || s.rec === "agreeing") && s.heard.length === 0 && s.t < stop.end + 0.3) return { ...next, wait: round(s.wait + a.by) };
  const t = round(s.t + a.by);
  const heard = s.rec === "on" ? call.lines.filter((l) => l.end <= t && l.end > s.t && !s.heard.includes(l.n)).map((l) => l.n) : [];
  return { ...next, t, heard: heard.length ? [...s.heard, ...heard] : s.heard };
};

const never = () => () => {};

/** Reads who is on the call from the address, like ?with=kabir,asha. */
export function useGuests(kind: CallKind): PersonId[] {
  const search = useSyncExternalStore(never, () => window.location.search, () => "");
  return useMemo(() => {
    const some = (new URLSearchParams(search).get("with") ?? "").split(",").filter(isPerson);
    if (kind === "one") return [some[0] ?? "kabir"];
    return some.length > 1 ? some : ["kabir", "asha", "sunita", "dev", "farah"];
  }, [search, kind]);
}

export function useCallRun(kind: CallKind) {
  const guests = useGuests(kind);
  const call = useMemo(() => makeCall(kind, guests), [kind, guests]);
  const [s, act] = useReducer(useMemo(() => reducer(call), [call]), FRESH);
  const [playing, setPlaying] = useState(true);
  const [ringing, setRinging] = useState(kind === "one");
  const [over, setOver] = useState(false);

  useEffect(() => {
    if (!ringing) return;
    const id = setTimeout(() => setRinging(false), 2200);
    return () => clearTimeout(id);
  }, [ringing]);
  useEffect(() => {
    if (!playing || over || ringing) return;
    const id = setInterval(() => !document.hidden && act({ do: "tick", by: 0.1 }), 100);
    return () => clearInterval(id);
  }, [playing, over, ringing]);

  const line = call.lines.find((l) => l.at <= s.t && s.t < l.end + 0.5) ?? null;
  const opened = call.lines.find((l) => l.share === "start");
  const closed = call.lines.find((l) => l.share === "end");
  const showing = opened && s.t >= opened.at && !(closed && s.t >= closed.end) ? opened.who : null;

  return {
    call,
    ...s,
    time: s.t + s.wait,
    ringing,
    playing,
    setPlaying,
    over,
    finished: s.t >= call.length,
    line: s.t < (line?.end ?? 0) + 0.5 ? line : null,
    speaker: line && s.t < line.end && playing ? line.who : null,
    last: [...call.lines].reverse().find((l) => l.at <= s.t) ?? null,
    showing,
    notes: call.notes.filter((n) => s.heard.includes(n.line)),
    record: useCallback((to: Rec) => act({ do: "rec", to }), []),
    mark: useCallback(() => act({ do: "mark" }), []),
    leave: () => setOver(true),
    again: () => {
      act({ do: "restart" });
      setOver(false);
      setPlaying(true);
      setRinging(kind === "one");
    },
  };
}
export type CallRun = ReturnType<typeof useCallRun>;

/** Your camera. It starts when you press the button, never by itself. */
export function useCamera() {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string>();
  const [asking, setAsking] = useState(false);
  const live = useRef<MediaStream | null>(null);
  const stop = useCallback(() => {
    live.current?.getTracks().forEach((t) => t.stop());
    live.current = null;
    setStream(null);
  }, []);
  const start = useCallback(async () => {
    setError(undefined);
    if (!navigator.mediaDevices?.getUserMedia) return setError("This browser can’t use a camera. Try a recent Chrome, Edge, Safari or Firefox.");
    setAsking(true);
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, facingMode: "user" } });
      live.current = s;
      setStream(s);
    } catch (e) {
      const name = e instanceof DOMException ? e.name : "";
      setError(name === "NotAllowedError" ? "Camera blocked. Allow it in your browser’s site settings, then try again." : name === "NotFoundError" ? "No camera found. Your picture is shown instead." : "The camera couldn’t start. Close other apps that use it and try again.");
    }
    setAsking(false);
  }, []);
  useEffect(() => stop, [stop]);
  return { stream, error, asking, on: !!stream, start, stop, toggle: () => (live.current ? stop() : void start()) };
}

export type Share = { by: PersonId; stream: MediaStream | null };

/** Sharing: your real screen, or a sample page when you only want to see how it looks. */
export function useShare() {
  const [share, setShare] = useState<Share | null>(null);
  const [error, setError] = useState<string>();
  const live = useRef<MediaStream | null>(null);
  const canShare = useSyncExternalStore(never, () => !!navigator.mediaDevices?.getDisplayMedia, () => true);
  const stop = useCallback(() => {
    live.current?.getTracks().forEach((t) => t.stop());
    live.current = null;
    setShare(null);
  }, []);
  const screen = useCallback(async () => {
    setError(undefined);
    try {
      const s = await navigator.mediaDevices.getDisplayMedia({ video: true });
      live.current?.getTracks().forEach((t) => t.stop());
      live.current = s;
      // The browser has its own "Stop sharing" button.
      s.getVideoTracks()[0]?.addEventListener("ended", stop);
      setShare({ by: "you", stream: s });
    } catch (e) {
      // Closing the browser's picker is a choice, not a fault.
      if (!(e instanceof DOMException && e.name === "NotAllowedError")) setError("Your screen couldn’t be shared. Try again, or share the sample page.");
    }
  }, [stop]);
  useEffect(() => () => live.current?.getTracks().forEach((t) => t.stop()), []);
  return { share, error, canShare, screen, sample: () => setShare({ by: "you", stream: null }), stop };
}

const READY = "neev-call-ready";
/** Called before the page changes, so what you switched on in the lobby is on in the call. */
export function bring(ready: { mic: boolean; camera: boolean }) {
  try {
    sessionStorage.setItem(READY, JSON.stringify(ready));
  } catch {
    // Private windows can refuse storage.
  }
}

/** Your microphone, camera and screen in one place. Choices made before the call come along. */
export function useMyself() {
  const mic = useMicrophone();
  const camera = useCamera();
  const share = useShare();
  const { start: startMic } = mic;
  const { start: startCamera } = camera;
  useEffect(() => {
    let ready = { mic: false, camera: false };
    try {
      ready = { ...ready, ...JSON.parse(sessionStorage.getItem(READY) ?? "{}") };
      sessionStorage.removeItem(READY);
    } catch {
      // Without storage people switch them on here.
    }
    const id = setTimeout(() => {
      if (ready.mic) void startMic();
      if (ready.camera) void startCamera();
    });
    return () => clearTimeout(id);
  }, [startMic, startCamera]);
  const off = () => {
    mic.stop();
    camera.stop();
    share.stop();
  };
  return {
    mic,
    camera,
    share,
    off,
    micOn: mic.status === "on" && !mic.muted,
    toggleMic: () => (mic.status === "on" ? mic.setMuted(!mic.muted) : void mic.start()),
  };
}
export type Myself = ReturnType<typeof useMyself>;
