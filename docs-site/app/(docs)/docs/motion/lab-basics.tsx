"use client";

// Motion lab, part 1: the curve playground, "grows from where you tapped" and the sheet you can throw.
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Button, Select, SegmentedControl, useSpring } from "@amanthakur/neev";
import tokens from "@amanthakur/neev/tokens.json";

const t = tokens.shared as Record<string, string>;

/* ---------- Cubic bézier, for drawing the curves and moving the dots ---------- */

const parse = (css: string) => css.match(/[\d.]+/g)!.map(Number) as [number, number, number, number];
function bezier([x1, y1, x2, y2]: [number, number, number, number]) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (u: number) => ((ax * u + bx) * u + cx) * u;
  const sy = (u: number) => ((ay * u + by) * u + cy) * u;
  const dx = (u: number) => (3 * ax * u + 2 * bx) * u + cx;
  return (x: number) => {
    let u = x;
    for (let i = 0; i < 8; i++) {
      const d = dx(u);
      if (Math.abs(d) < 1e-6) break;
      u -= (sx(u) - x) / d;
    }
    return sy(Math.min(1, Math.max(0, u)));
  };
}

export const CURVES = [
  { id: "ease", name: "Standard", ms: 250, use: "Hover, press, colour and size changes" },
  { id: "ease-arrive", name: "Arrive", ms: 250, use: "Menus, popups and dialogs appearing" },
  { id: "ease-travel", name: "Travel", ms: 400, use: "Drawers and things crossing the screen" },
  { id: "ease-exit", name: "Exit", ms: 120, use: "Anything leaving" },
] as const;
type CurveId = (typeof CURVES)[number]["id"];

function Graph({ id, progress }: { id: CurveId; progress: number }) {
  const f = bezier(parse(t[id]));
  const pts = Array.from({ length: 41 }, (_, i) => `${(i / 40) * 100},${100 - f(i / 40) * 100}`).join(" ");
  return (
    <svg className="ml-graph" viewBox="-6 -6 112 112" aria-hidden="true">
      <rect x="0" y="0" width="100" height="100" />
      <line x1="0" y1="100" x2="100" y2="0" className="ml-graph__linear" />
      <polyline points={pts} className="ml-graph__curve" />
      <line x1={progress * 100} y1="0" x2={progress * 100} y2="100" className="ml-graph__head" />
      <circle cx={progress * 100} cy={100 - f(progress) * 100} r="3.5" />
    </svg>
  );
}

/** Two curves side by side: a dot travels each track while a playhead runs along its graph. */
export function CurvePlayground({ reduced }: { reduced: boolean }) {
  const [a, setA] = useState<CurveId>("ease-arrive");
  const [b, setB] = useState<CurveId>("ease-travel");
  const [speed, setSpeed] = useState("1");
  const [p, setP] = useState({ a: 0, b: 0 });
  const raf = useRef(0);

  const play = () => {
    cancelAnimationFrame(raf.current);
    const slow = Number(speed);
    const da = CURVES.find((c) => c.id === a)!.ms * slow;
    const db = CURVES.find((c) => c.id === b)!.ms * slow;
    if (reduced) return setP({ a: 1, b: 1 });
    const start = performance.now();
    const step = (now: number) => {
      const e = now - start;
      setP({ a: Math.min(1, e / da), b: Math.min(1, e / db) });
      if (e < Math.max(da, db)) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const lane = (id: CurveId, progress: number, set: (v: CurveId) => void, label: string) => {
    const c = CURVES.find((x) => x.id === id)!;
    const y = bezier(parse(t[id]))(progress);
    return (
      <div className="ml-lane">
        <Select aria-label={label} size="sm" value={id} onChange={(e) => set(e.target.value as CurveId)}>
          {CURVES.map((x) => (
            <option key={x.id} value={x.id}>
              {x.name}, {x.ms}ms
            </option>
          ))}
        </Select>
        <Graph id={id} progress={progress} />
        <div className="ml-track" aria-hidden="true">
          <span className="ml-dot" style={{ left: `calc(${y * 100}% - ${y * 1.25}rem)` }} />
        </div>
        <p className="ml-note">
          <code>--nv-{id}</code> {c.use.toLowerCase()}.
        </p>
      </div>
    );
  };

  return (
    <div className="ml-card">
      <div className="ml-lanes">
        {lane(a, p.a, setA, "First curve")}
        {lane(b, p.b, setB, "Second curve")}
      </div>
      <div className="ml-bar">
        <Button size="sm" variant="primary" icon="play" onClick={play}>
          Play both
        </Button>
        <SegmentedControl
          label="Speed"
          size="sm"
          value={speed}
          onValueChange={setSpeed}
          options={[
            { value: "1", label: "Real speed" },
            { value: "4", label: "4× slower" },
            { value: "10", label: "10× slower" },
          ]}
        />
      </div>
    </div>
  );
}

/* ---------- Grows from where you tapped ---------- */

const ITEMS = ["Copy link", "Send by email", "Download PDF"];

export function OriginDemo({ reduced }: { reduced: boolean }) {
  const [open, setOpen] = useState<null | "button" | "middle">(null);
  const box = (kind: "button" | "middle", title: string, verdict: string) => (
    <div className="ml-origin" data-kind={kind}>
      <p className="ml-origin__title">{title}</p>
      {open === kind && (
        <ul className="ml-menu" data-reduced={reduced || undefined} aria-label="Share options">
          {ITEMS.map((i) => (
            <li key={i}>
              <button type="button" onClick={() => setOpen(null)}>
                {i}
              </button>
            </li>
          ))}
        </ul>
      )}
      <Button size="sm" icon="send" aria-expanded={open === kind} onClick={() => setOpen(open === kind ? null : kind)}>
        Share
      </Button>
      <p className="ml-note">{verdict}</p>
    </div>
  );
  return (
    <div className="ml-card">
      <div className="ml-pair" onKeyDown={(e) => e.key === "Escape" && setOpen(null)}>
        {box("button", "From the button", "The menu grows out of what you pressed, so your eye is already there.")}
        {box("middle", "From the middle", "It appears from nowhere in particular, and your eye has to go looking.")}
      </div>
    </div>
  );
}

/* ---------- A sheet you can throw ---------- */

const FRAME_H = 440;
const SNAP = { large: 40, medium: 220, closed: FRAME_H } as const;
type Snap = keyof typeof SNAP;

export function ThrowDemo({ reduced }: { reduced: boolean }) {
  const sheet = useRef<HTMLDivElement>(null);
  const [readout, setReadout] = useState({ v: 0, to: "medium" as Snap, grabbed: false });
  const spring = useSpring(SNAP.medium, {
    stiffness: 420,
    damping: 38,
    onUpdate: (y) => {
      if (sheet.current) sheet.current.style.transform = `translateY(${y}px)`;
    },
  });
  const drag = useRef<{ y0: number; s0: number; last: number; t: number; v: number; caught: boolean } | null>(null);

  useEffect(() => spring.set(SNAP.medium), [spring]);

  const go = (to: Snap, v = 0, grabbed = false) => {
    setReadout({ v: Math.round(v), to, grabbed });
    if (reduced) spring.set(SNAP[to]);
    else spring.to(SNAP[to], v);
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const wasMoving = spring.isMoving();
    spring.stop();
    drag.current = { y0: e.clientY, s0: spring.get(), last: e.clientY, t: performance.now(), v: 0, caught: wasMoving };
    setReadout((r) => ({ ...r, grabbed: wasMoving }));
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    let y = d.s0 + e.clientY - d.y0;
    if (y < SNAP.large) y = SNAP.large - Math.sqrt(SNAP.large - y) * 2;
    const now = performance.now();
    d.v = ((e.clientY - d.last) / Math.max(1, now - d.t)) * 1000;
    d.last = e.clientY;
    d.t = now;
    spring.set(y);
  };
  const up = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    const land = spring.get() + d.v * 0.18;
    const to: Snap = land > SNAP.medium + 120 ? "closed" : Math.abs(land - SNAP.large) < Math.abs(land - SNAP.medium) ? "large" : "medium";
    go(to, d.v, d.caught);
  };

  return (
    <div className="ml-card ml-throw">
      <div className="ml-phone" style={{ height: FRAME_H }}>
        <div className="ml-phone__app" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div ref={sheet} className="ml-sheet" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          <span className="ml-sheet__grab" aria-hidden="true" />
          <strong>Drag me</strong>
          <p>Throw me up, down or away. Grab me while I’m still moving.</p>
        </div>
        {readout.to === "closed" && (
          <Button size="sm" className="ml-phone__reopen" onClick={() => go("medium")}>
            Open the sheet
          </Button>
        )}
      </div>
      <div className="ml-side">
        <dl className="ml-readout" aria-live="polite">
          <dt>Let go at</dt>
          <dd>{Math.abs(readout.v).toLocaleString()} px/s</dd>
          <dt>Landed at</dt>
          <dd>{readout.to}</dd>
          <dt>Caught mid-flight</dt>
          <dd>{readout.grabbed ? "Yes" : "No"}</dd>
        </dl>
        <p className="ml-note">
          The sheet keeps the speed you let go with, then a spring settles it at the nearest height. Grab it while it moves and it stops in your hand:
          nobody waits for an animation.
        </p>
        <div className="ml-bar" role="group" aria-label="Move the sheet">
          <Button size="sm" onClick={() => go("large")}>
            Large
          </Button>
          <Button size="sm" onClick={() => go("medium")}>
            Medium
          </Button>
          <Button size="sm" onClick={() => go("closed")}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
