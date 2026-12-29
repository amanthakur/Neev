"use client";

import { NeevIcon, NeevMark, NeevWordmark } from "@amanthakur/neev";

export default function NeevLogoDemo() {
  return (
    <div className="demo-row" style={{ gap: "2.5rem" }}>
      <span className="demo-row">
        <NeevIcon size={32} />
        <NeevWordmark size={17} />
      </span>
      <NeevIcon size={72} label="Neev" />
      <NeevMark size={80} label="Neev" />
    </div>
  );
}
