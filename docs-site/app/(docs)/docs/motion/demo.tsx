"use client";

import { Button } from "@amanthakur/neev";
import { useState } from "react";

const ROWS: [string, string, string][] = [
  ["Standard", "var(--nv-ease)", "var(--nv-dur)"],
  ["Arrive", "var(--nv-ease-arrive)", "var(--nv-dur)"],
  ["Travel", "var(--nv-ease-travel)", "var(--nv-dur-slow)"],
  ["Exit", "var(--nv-ease-exit)", "var(--nv-dur-exit)"],
];

export function MotionDemo() {
  const [play, setPlay] = useState(false);
  return (
    <div className="demo-stack demo-wide">
      <div className="f-motion" data-play={play ? "" : undefined}>
        {ROWS.map(([name, ease, dur]) => (
          <div key={name} className="f-motion__row">
            <span>{name}</span>
            <span className="f-motion__track">
              <span className="f-motion__dot" style={{ transition: `left ${dur} ${ease}` }} />
            </span>
          </div>
        ))}
      </div>
      <Button size="sm" icon="play" style={{ alignSelf: "flex-start" }} onClick={() => setPlay((p) => !p)}>
        {play ? "Play back" : "Play"}
      </Button>
    </div>
  );
}
