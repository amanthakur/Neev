// The people on the calls. They are made up: the photos were made by AI, so nobody's real face is used (see photos/README.md).
import type { CSSProperties } from "react";
import asha from "./photos/asha.webp";
import dev from "./photos/dev.webp";
import farah from "./photos/farah.webp";
import kabir from "./photos/kabir.webp";
import sunita from "./photos/sunita.webp";
import you from "./photos/you.webp";

type Known = "you" | "kabir" | "asha" | "sunita" | "dev" | "farah";
/** Somebody invited by email. All we know about them is the address, so that is their id. */
type Guest = `guest:${string}`;
export type PersonId = Known | Guest;
export type Person = { id: PersonId; name: string; first: string; role: string; email: string };

const PEOPLE: Record<Known, Person> = {
  you: { id: "you", name: "Meera Iyer", first: "Meera", role: "You", email: "meera@neev.example" },
  kabir: { id: "kabir", name: "Kabir Shah", first: "Kabir", role: "Packaging and stock", email: "kabir@neev.example" },
  asha: { id: "asha", name: "Asha Nair", first: "Asha", role: "Design", email: "asha@neev.example" },
  sunita: { id: "sunita", name: "Sunita Rao", first: "Sunita", role: "Runs the reading room", email: "sunita@neev.example" },
  dev: { id: "dev", name: "Dev Menon", first: "Dev", role: "Money and budget", email: "dev@neev.example" },
  farah: { id: "farah", name: "Farah Khan", first: "Farah", role: "Schools and teachers", email: "farah@neev.example" },
};
export const OTHERS: PersonId[] = ["kabir", "asha", "sunita", "dev", "farah"];
/** More windows than this and the faces get too small to read. You are one more. */
export const MOST = 8;

export const isGuest = (id: PersonId): id is Guest => id.startsWith("guest:");
export const isPerson = (x: string): x is PersonId => OTHERS.includes(x as PersonId);
/** The person behind an address: somebody you know, or a new guest. */
export const idOf = (email: string): PersonId => Object.values(PEOPLE).find((p) => p.email === email)?.id ?? `guest:${email}`;

/** A guest's name is read from the address: ravi.kumar@… is Ravi Kumar. */
export function who(id: PersonId): Person {
  if (!isGuest(id)) return PEOPLE[id];
  const email = id.slice(6);
  const box = email.split("@")[0];
  const words = box.split("+")[0].split(/[^\p{L}\p{M}]+/u).filter(Boolean);
  const name = (words.length ? words : [box]).map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
  return { id, email, name, first: name.split(" ")[0], role: "Invited by email" };
}
export const names = (ids: PersonId[]) => {
  const all = ids.map((id) => who(id).first);
  return all.length < 2 ? (all[0] ?? "") : `${all.slice(0, -1).join(", ")} and ${all.at(-1)}`;
};

/** The photo, the colour of the light in that person's window, and where the eyes are from the top. */
const LOOKS: Record<Known, { src: string; glow: string; eyes: string }> = {
  you: { src: you.src, glow: "#b6a2fa", eyes: "36%" },
  kabir: { src: kabir.src, glow: "#7fb8ff", eyes: "32%" },
  asha: { src: asha.src, glow: "#ff9d86", eyes: "36%" },
  sunita: { src: sunita.src, glow: "#54d3c5", eyes: "36%" },
  dev: { src: dev.src, glow: "#a5dc88", eyes: "40%" },
  farah: { src: farah.src, glow: "#ff9cc4", eyes: "32%" },
};
/** Guests get a colour of their own, always the same for the same address. */
const GUEST_GLOWS = ["#f2c55c", "#7fdcf5", "#d6a1ff", "#ffb27a", "#8fe3b0"];
export const glowOf = (id: PersonId) => (isGuest(id) ? GUEST_GLOWS[[...id].reduce((n, c) => n + c.charCodeAt(0), 0) % GUEST_GLOWS.length] : LOOKS[id].glow);

/** A photo that fills its box like a video would. "far" is for very wide windows: the photo keeps its size there, and
 *  a soft copy of it fills the sides. The name always stands beside it, so it needs no text of its own. */
export function Portrait({ id, frame = "near" }: { id: PersonId; frame?: "near" | "far" | "close" }) {
  if (isGuest(id))
    return (
      <span className="cl-face cl-letter" style={{ "--glow": glowOf(id) } as CSSProperties} aria-hidden="true">
        <span>{who(id).name[0]}</span>
      </span>
    );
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
