"use client";

import { NEEV_CHARACTERS, NeevCharacter, type NeevCharacterKind } from "@amanthakur/neev";
import { useState } from "react";

/** The four characters, standing on whatever is below them. Their eyes follow the pointer, and a press
 *  makes one smile. Only for warmth, so screen readers skip it. */
export function Lineup() {
  const [glad, setGlad] = useState<NeevCharacterKind | null>(null);
  return (
    <div className="lineup" aria-hidden="true">
      {NEEV_CHARACTERS.map((kind) => (
        <span key={kind} data-glad={glad === kind || undefined} onPointerDown={() => setGlad(kind)} onPointerLeave={() => setGlad(null)}>
          <NeevCharacter kind={kind} look="pointer" mood={glad === kind ? "happy" : "calm"} />
        </span>
      ))}
    </div>
  );
}
