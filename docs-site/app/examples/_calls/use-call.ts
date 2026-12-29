"use client";

// The running call: the clock, who is speaking, what Lekha may hear, and your own camera and screen.
// The camera, microphone and screen are real and stay in this browser. The other people are a script.
import { useCallback, useEffect, useMemo, useReducer, useRef, useState, useSyncExternalStore } from "react";
import { useMicrophone } from "@amanthakur/neev";
import { TOO_LATE, freePart, makeCall, type Call, type CallKind, type Join } from "./scripts";
import { isGuest, isPerson, type PersonId } from "./people";

/** asking: nobody has answered yet. agreeing: the others are being asked. */
export type Rec = "asking" | "agreeing" | "on" | "paused" | "off";
/** Who is on the call from the start, and who is still on the way. */
export type Guests = { people: PersonId[]; coming: PersonId[] };
type Waiting = { id: PersonId; left: number };
type State = { t: number; wait: number; rec: Rec; asked: PersonId[]; yes: PersonId[]; agreed: number; since: number; heard: number[]; marks: number[]; waiting: Waiting[]; joined: Join[] };
type Action = { do: "tick"; by: number; talk: boolean } | { do: "rec"; to: Rec } | { do: "mark" } | { do: "add"; ids: PersonId[] } | { do: "cancel"; id: PersonId } | { do: "restart" };
const round = (n: number) => Math.round(n * 100) / 100;

const fresh = (coming: PersonId[]): State => ({ t: 0, wait: 0, rec: "asking", asked: [], yes: [], agreed: 0, since: 0, heard: [], marks: [], waiting: coming.map((id, i) => ({ id, left: 4 + i * 2.5 })), joined: [] });

/** The call changes when somebody joins. What was already said stays as it was. */
function calls(kind: CallKind, people: PersonId[]) {
  const made = new WeakMap<Join[], Call>();
  return (joined: Join[]) => {
    const call = made.get(joined) ?? makeCall(kind, people, joined);
    made.set(joined, call);
    return call;
  };
}

const reducer = (kind: CallKind, { people, coming }: Guests, callWith: (joined: Join[]) => Call) => {
  const join = (s: State, id: PersonId): State => {
    const said = callWith(s.joined).lines.filter((l) => l.at <= s.t);
    const all = callWith(s.joined).lines.length;
    const done = said.length === all && all > 0 && s.t >= said[all - 1].end + 0.3;
    const after = done ? TOO_LATE : said.length ? Math.floor(said[said.length - 1].n) : -1;
    const next = { ...s, joined: [...s.joined, { id, after, as: freePart(kind, id, people, s.joined) }] };
    // Whoever comes later is asked too. Until they agree, nothing is recorded.
    if (s.rec === "on") return { ...next, rec: "agreeing", asked: [id], agreed: 0, since: 0 };
    return s.rec === "agreeing" ? { ...next, asked: [...s.asked, id] } : next;
  };

  return (s: State, a: Action): State => {
    const call = callWith(s.joined);
    if (a.do === "restart") return fresh(coming);
    if (a.do === "cancel") return { ...s, waiting: s.waiting.filter((w) => w.id !== a.id) };
    if (a.do === "add") {
      const added = a.ids.filter((id) => !call.people.includes(id) && !s.waiting.some((w) => w.id === id));
      return { ...s, waiting: [...s.waiting, ...added.map((id, i) => ({ id, left: (isGuest(id) ? 6 : 3) + i * 1.5 }))] };
    }
    if (a.do === "rec") {
      if (a.to === "off") return { ...s, rec: "off", asked: [], yes: [] };
      if (a.to === "paused") return { ...s, rec: "paused" };
      const asked = call.people.filter((p) => !s.yes.includes(p));
      return { ...s, rec: a.to === "on" && !asked.length ? "on" : "agreeing", asked, agreed: 0, since: 0 };
    }
    if (a.do === "mark") {
      // She may only keep what she was allowed to hear.
      if (s.rec !== "on") return s;
      const line = [...call.lines].reverse().find((l) => l.at <= s.t);
      return !line || s.marks.includes(line.n) ? s : { ...s, marks: [...s.marks, line.n], heard: s.heard.includes(line.n) ? s.heard : [...s.heard, line.n] };
    }
    if (s.waiting.length) {
      const waiting = s.waiting.map((w) => ({ ...w, left: round(w.left - a.by) }));
      const here = waiting.filter((w) => w.left <= 0);
      s = here.reduce((all, w) => join(all, w.id), { ...s, waiting: waiting.filter((w) => w.left > 0) });
    }
    let next = s;
    if (s.rec === "agreeing") {
      const since = round(s.since + a.by);
      // One new person gets a moment to read the question.
      const late = s.yes.length ? 1.5 : 0;
      const agreed = Math.max(0, Math.min(s.asked.length, Math.floor((since - late) / 0.55)));
      const all = agreed === s.asked.length && since > late + s.asked.length * 0.55 + 0.5;
      next = { ...next, since, agreed, rec: all ? "on" : "agreeing", yes: all ? [...s.yes, ...s.asked] : s.yes };
    }
    const now = callWith(s.joined);
    // Nobody talks to an empty room.
    if (!a.talk || !now.people.length) return next;
    // The talk waits for the answer about notes. The call's clock goes on.
    const stop = now.lines.find((l) => l.asks);
    if (stop && s.t >= stop.end && (s.rec === "asking" || s.rec === "agreeing") && s.heard.length === 0 && s.t < stop.end + 0.3) return { ...next, wait: round(s.wait + a.by) };
    const t = round(s.t + a.by);
    const heard = s.rec === "on" ? now.lines.filter((l) => l.end <= t && l.end > s.t && !s.heard.includes(l.n)).map((l) => l.n) : [];
    return { ...next, t, heard: heard.length ? [...s.heard, ...heard] : s.heard };
  };
};

const never = () => () => {};
const INVITED = "neev-call-invited";

/** Email addresses are personal, so they travel in this tab's storage and never in the address bar. */
export function bringInvited(ids: PersonId[]) {
  try {
    sessionStorage.setItem(INVITED, JSON.stringify(ids));
  } catch {
    // Without storage they can still be added during the call.
  }
}
function readInvited(): PersonId[] {
  try {
    const all: unknown = JSON.parse(sessionStorage.getItem(INVITED) ?? "[]");
    return Array.isArray(all) ? all.filter((x): x is PersonId => typeof x === "string" && x.startsWith("guest:") && x.length > 6) : [];
  } catch {
    return [];
  }
}

/** Reads who is on the call from the address, like ?with=kabir,asha. */
export function useGuests(kind: CallKind): Guests {
  const search = useSyncExternalStore(never, () => window.location.search, () => "");
  return useMemo(() => {
    const query = new URLSearchParams(search);
    const some = [...new Set((query.get("with") ?? "").split(",").filter(isPerson))];
    const coming = query.has("invited") ? readInvited() : [];
    if (kind === "one") return { people: [some[0] ?? coming[0] ?? "kabir"], coming: [] };
    return some.length + coming.length > 1 ? { people: some, coming } : { people: ["kabir", "asha", "sunita", "dev", "farah"], coming: [] };
  }, [search, kind]);
}

export function useCallRun(kind: CallKind, guests: Guests) {
  const callWith = useMemo(() => calls(kind, guests.people), [kind, guests]);
  const [s, act] = useReducer(useMemo(() => reducer(kind, guests, callWith), [kind, guests, callWith]), guests.coming, fresh);
  const call = callWith(s.joined);
  const [playing, setPlaying] = useState(true);
  const [ringing, setRinging] = useState(kind === "one");
  const [over, setOver] = useState(false);

  const ringFor = isGuest(guests.people[0] ?? "you") ? 4500 : 2200;
  useEffect(() => {
    if (!ringing) return;
    const id = setTimeout(() => setRinging(false), ringFor);
    return () => clearTimeout(id);
  }, [ringing, ringFor]);
  useEffect(() => {
    if (over) return;
    const id = setInterval(() => !document.hidden && act({ do: "tick", by: 0.1, talk: playing && !ringing }), 100);
    return () => clearInterval(id);
  }, [playing, over, ringing]);

  const line = call.lines.find((l) => l.at <= s.t && s.t < l.end + 0.5) ?? null;
  const opened = call.lines.find((l) => l.share === "start");
  const closed = call.lines.find((l) => l.share === "end");
  const showing = opened && s.t >= opened.at && !(closed && s.t >= closed.end) ? opened.who : null;

  return {
    call,
    ...s,
    /** Everybody but you and those who are still on the way. */
    first: guests.people,
    /** Somebody new is being asked while the call already had a yes from the others. */
    late: s.rec === "agreeing" && s.yes.length > 0,
    time: s.t + s.wait,
    ringing,
    playing,
    setPlaying,
    over,
    finished: call.people.length > 0 && s.t >= call.length,
    line: s.t < (line?.end ?? 0) + 0.5 ? line : null,
    speaker: line && s.t < line.end && playing ? line.who : null,
    last: [...call.lines].reverse().find((l) => l.at <= s.t) ?? null,
    showing,
    notes: call.notes.filter((n) => s.heard.includes(n.line)),
    record: useCallback((to: Rec) => act({ do: "rec", to }), []),
    mark: useCallback(() => act({ do: "mark" }), []),
    add: useCallback((ids: PersonId[]) => act({ do: "add", ids }), []),
    cancel: useCallback((id: PersonId) => act({ do: "cancel", id }), []),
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
