"use client";

import { useRef, useState, type PointerEvent } from "react";
import { Button, useFlipList, useSpring } from "@amanthakur/neev";

const START = ["Asha", "Kabir", "Leela", "Ravi", "Meera", "Noor"];

export default function MotionHooksDemo() {
  const puck = useRef<HTMLSpanElement>(null);
  const spring = useSpring(0, { stiffness: 260, damping: 14, onUpdate: (x) => puck.current && (puck.current.style.transform = `translateX(${x}px)`) });
  const drag = useRef<{ x0: number; s0: number; last: number; t: number; v: number } | null>(null);
  const [names, setNames] = useState(START);
  const list = useFlipList<HTMLUListElement>();

  const down = (e: PointerEvent<HTMLSpanElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    spring.stop();
    drag.current = { x0: e.clientX, s0: spring.get(), last: e.clientX, t: performance.now(), v: 0 };
  };
  const move = (e: PointerEvent<HTMLSpanElement>) => {
    const d = drag.current;
    if (!d) return;
    const now = performance.now();
    d.v = ((e.clientX - d.last) / Math.max(1, now - d.t)) * 1000;
    d.last = e.clientX;
    d.t = now;
    spring.set(d.s0 + e.clientX - d.x0);
  };
  const up = () => {
    if (drag.current) spring.to(0, drag.current.v);
    drag.current = null;
  };

  return (
    <div className="demo-stack">
      <div className="demo-track">
        <span ref={puck} className="demo-puck" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} role="img" aria-label="A ball on a spring. Drag and let go." />
      </div>
      <Button size="sm" onClick={() => setNames((n) => [...n].sort(() => Math.random() - 0.5))}>
        Shuffle
      </Button>
      <ul ref={list} className="demo-flip">
        {names.map((n) => (
          <li key={n} data-flip-key={n}>
            {n}
          </li>
        ))}
      </ul>
    </div>
  );
}
