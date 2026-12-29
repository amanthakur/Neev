"use client";

// The house: every person sits in an arched window, and the window of whoever speaks lights up.
import { useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { Icon, useReducedMotion } from "@amanthakur/neev";
import { Portrait, glowOf, isGuest, who, type PersonId } from "./people";
import type { Share } from "./use-call";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function Video({ stream, mirror, label }: { stream: MediaStream; mirror?: boolean; label: string }) {
  const el = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (el.current) el.current.srcObject = stream;
  }, [stream]);
  return <video ref={el} className="cl-video" data-mirror={mirror || undefined} autoPlay muted playsInline aria-label={label} />;
}

export function Window({ id, speaking, big, camera, micOff, waiting, onStop, children, className }: { id: PersonId; speaking?: boolean; big?: boolean; camera?: MediaStream | null; micOff?: boolean; /** Still on the way. */ waiting?: boolean; onStop?: () => void; children?: ReactNode; className?: string }) {
  const name = id === "you" ? "You" : who(id).name;
  return (
    <figure className={`cl-window ${className ?? ""}`} data-id={id} data-speaking={speaking || undefined} data-big={big || undefined} data-waiting={waiting || undefined} style={{ "--glow": glowOf(id) } as CSSProperties}>
      <div className="cl-window__pane">{camera ? <Video stream={camera} mirror label="Your camera" /> : <Portrait id={id} frame={big ? "far" : "near"} />}</div>
      <figcaption>
        {micOff && <Icon name="mic-off" />}
        {speaking && (
          <i className="cl-voice" aria-hidden="true">
            <b />
            <b />
            <b />
          </i>
        )}
        <span>{waiting && onStop ? `${isGuest(id) ? "Waiting for" : "Calling"} ${who(id).first}` : name}</span>
        <span className="nv-sr-only">{[speaking && "speaking", micOff && "microphone off"].filter(Boolean).map((x) => `, ${x}`)}</span>
      </figcaption>
      {waiting && onStop && (
        <button type="button" className="cl-window__stop" aria-label={isGuest(id) ? `Cancel the invite for ${name}` : `Stop calling ${name}`} onClick={onStop}>
          <Icon name="close" />
        </button>
      )}
      {children}
    </figure>
  );
}

/** The page Dev shows, and the one you can share without showing your own screen. */
export function SamplePage() {
  const rows = [
    ["Shelves", 32000],
    ["Books", 30000],
    ["Lights and paint", 18000],
  ] as const;
  return (
    <div className="cl-page">
      <p className="cl-page__title">Reading room budget</p>
      <p className="cl-page__sum">
        <strong>₹80,000</strong> for the opening
      </p>
      <table>
        <tbody>
          {rows.map(([name, n]) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              <td>
                <i style={{ width: `${(n / 32000) * 100}%` }} />
              </td>
              <td>₹{n.toLocaleString("en-IN")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Screen({ share, onStop }: { share: Share; onStop: () => void }) {
  const mine = share.by === "you";
  return (
    <figure className="cl-screen" data-id="screen">
      <div className="cl-screen__pane">{share.stream ? <Video stream={share.stream} label="Your shared screen" /> : <SamplePage />}</div>
      <figcaption>
        <span>{mine ? "You are sharing your screen" : `${who(share.by).first} is sharing`}</span>
        {mine && (
          <button type="button" onClick={onStop}>
            Stop sharing
          </button>
        )}
      </figcaption>
    </figure>
  );
}

/** Moves the windows from where they were to where they are, so nobody jumps when the layout changes. */
export function useRearrange(key: string) {
  const el = useRef<HTMLDivElement>(null);
  const was = useRef(new Map<string, DOMRect>());
  const still = useReducedMotion();
  useIsoLayoutEffect(() => {
    const kids = () => Array.from(el.current?.querySelectorAll<HTMLElement>(":scope > [data-id]") ?? []);
    if (!still) {
      for (const k of kids()) {
        const now = k.getBoundingClientRect();
        const old = was.current.get(k.dataset.id!);
        const ease = { duration: 520, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };
        if (!old) k.animate?.([{ opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1 }], ease);
        else if (Math.abs(old.x - now.x) + Math.abs(old.y - now.y) + Math.abs(old.width - now.width) > 4)
          k.animate?.([{ transformOrigin: "0 0", transform: `translate(${old.x - now.x}px, ${old.y - now.y}px) scale(${old.width / now.width}, ${old.height / now.height})` }, { transformOrigin: "0 0", transform: "none" }], ease);
      }
    }
    const seen = was.current;
    return () => {
      seen.clear();
      for (const k of kids()) seen.set(k.dataset.id!, k.getBoundingClientRect());
    };
  }, [key, still]);
  return el;
}
