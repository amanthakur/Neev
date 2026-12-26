// The people on the calls. They are made up: the photos were made by AI, so nobody's real face is used (see photos/README.md).
import type { CSSProperties } from "react";
import asha from "./photos/asha.webp";
import dev from "./photos/dev.webp";
import farah from "./photos/farah.webp";
import kabir from "./photos/kabir.webp";
import sunita from "./photos/sunita.webp";
import you from "./photos/you.webp";

export type PersonId = "you" | "kabir" | "asha" | "sunita" | "dev" | "farah";
export type Person = { id: PersonId; name: string; first: string; role: string };

export const PEOPLE: Record<PersonId, Person> = {
  you: { id: "you", name: "Meera Iyer", first: "Meera", role: "You" },
  kabir: { id: "kabir", name: "Kabir Shah", first: "Kabir", role: "Packaging and stock" },
  asha: { id: "asha", name: "Asha Nair", first: "Asha", role: "Design" },
  sunita: { id: "sunita", name: "Sunita Rao", first: "Sunita", role: "Runs the reading room" },
  dev: { id: "dev", name: "Dev Menon", first: "Dev", role: "Money and budget" },
  farah: { id: "farah", name: "Farah Khan", first: "Farah", role: "Schools and teachers" },
};
export const OTHERS: PersonId[] = ["kabir", "asha", "sunita", "dev", "farah"];

/** The photo, the colour of the light in that person's window, and where the eyes are from the top. */
const LOOKS: Record<PersonId, { src: string; glow: string; eyes: string }> = {
  you: { src: you.src, glow: "#b6a2fa", eyes: "36%" },
  kabir: { src: kabir.src, glow: "#7fb8ff", eyes: "32%" },
  asha: { src: asha.src, glow: "#ff9d86", eyes: "36%" },
  sunita: { src: sunita.src, glow: "#54d3c5", eyes: "36%" },
  dev: { src: dev.src, glow: "#a5dc88", eyes: "40%" },
  farah: { src: farah.src, glow: "#ff9cc4", eyes: "32%" },
};
export const glowOf = (id: PersonId) => LOOKS[id].glow;

/** A photo that fills its box like a video would. "far" is for very wide windows: the photo keeps its size there, and
 *  a soft copy of it fills the sides. The name always stands beside it, so it needs no text of its own. */
export function Portrait({ id, frame = "near" }: { id: PersonId; frame?: "near" | "far" | "close" }) {
  const { src, eyes } = LOOKS[id];
  return (
    <span className="cl-face" data-frame={frame} style={{ "--eyes": eyes } as CSSProperties}>
      {frame === "far" && <img className="cl-face__soft" src={src} alt="" draggable={false} />}
      <img src={src} alt="" width={512} height={512} draggable={false} />
    </span>
  );
}

/** A small round photo for lists. */
export function Face({ id, size = 40 }: { id: PersonId; size?: number }) {
  return (
    <span className="cl-round" style={{ width: size, height: size }} aria-hidden="true">
      <Portrait id={id} frame="close" />
    </span>
  );
}
