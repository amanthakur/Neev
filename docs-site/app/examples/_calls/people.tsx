// The people on the calls. All of them are made up and drawn here, so no photo of anyone is used.
import type { ReactNode } from "react";

export type PersonId = "you" | "kabir" | "asha" | "sunita" | "dev" | "farah";
type Look = { skin: string; shade: string; hair: string; top: string; wall: string; glow: string; back?: ReactNode; over?: ReactNode; torso?: ReactNode; brow?: string };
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

const Shelf = ({ y, c }: { y: number; c: string[] }) => (
  <g>
    {c.map((f, i) => (
      <rect key={i} x={14 + i * 15} y={y - 34 - ((i * 7) % 12)} width="12" height={34 + ((i * 7) % 12)} rx="2" fill={f} />
    ))}
    <rect x="4" y={y} width="92" height="5" rx="2.5" fill="rgb(0 0 0 / .22)" />
  </g>
);
const Plant = ({ x, c }: { x: number; c: string }) => (
  <g transform={`translate(${x} 0)`} fill={c}>
    <path d="M0 250C-6 214-34 204-42 176c26 4 40 24 43 48C2 190-10 168 4 138c18 24 16 54 6 84 8-22 22-34 40-36-6 28-30 36-38 64Z" />
  </g>
);

const LOOKS: Record<PersonId, Look> = {
  you: {
    skin: "#c98d63",
    shade: "#b0744c",
    hair: "#2a1c1f",
    top: "#6d49b8",
    wall: "#d9cdf6",
    glow: "#b6a2fa",
    back: <path d="M98 152C92 84 122 62 160 62s70 22 64 92c-2 30 6 46 2 62-16 12-36 12-46 8h-40c-12 4-30 4-46-8-4-18 6-34 4-64Z" />,
    over: <path d="M108 146c0-30 8-44 22-52 18 14 52 20 82 12 4 10 4 26 2 40 6-46-10-80-54-80s-62 34-52 80Z" />,
    torso: <path d="M132 236c8 20 48 20 56 0l8 4c-8 32-64 32-72 0Z" fill="#fff" fillOpacity=".28" />,
  },
  kabir: {
    skin: "#b57a4f",
    shade: "#9a6239",
    hair: "#1d1a1c",
    top: "#0f6f6b",
    wall: "#a8dcd5",
    glow: "#54d3c5",
    over: (
      <>
        <path d="M106 142c-8-50 14-82 58-82 40 0 58 30 50 82-4-10-6-22-10-30-20 2-52-2-70-14-12 10-20 24-28 44Z" />
        <path d="M107 150c2 48 22 72 53 72s51-24 53-72c-5 16-11 26-19 29-9 3-14-4-34-4s-25 7-34 4c-8-3-14-13-19-29Zm33 39c6-9 34-9 40 0-4 17-36 17-40 0Z" fillRule="evenodd" />
      </>
    ),
    torso: <path d="M136 234l24 26 24-26 10 6-34 42-34-42Z" fill="#0a5552" />,
  },
  asha: {
    skin: "#a96b45",
    shade: "#8d5434",
    hair: "#241613",
    top: "#e0705a",
    wall: "#fbd3c4",
    glow: "#ff9d86",
    back: <path d="M94 160C84 88 116 58 160 58s76 30 66 102c-4 34 10 70 6 112-30 14-46 4-50-30h-44c-4 34-20 44-50 30-4-44 10-78 6-112Z" />,
    over: <path d="M107 150c-4-54 12-86 53-86s57 32 53 86c-8-20-30-34-53-60-23 26-45 40-53 60Z" />,
    torso: (
      <>
        <path d="M128 238c10 24 54 24 64 0l6 3c-10 34-66 34-76 0Z" fill="#f7c86a" />
        <circle cx="106" cy="170" r="5" fill="#f7c86a" />
        <circle cx="214" cy="170" r="5" fill="#f7c86a" />
        <circle cx="160" cy="118" r="3.4" fill="#b3261e" />
      </>
    ),
  },
  sunita: {
    skin: "#c08a63",
    shade: "#a5714b",
    hair: "#b9b4bb",
    top: "#2f6d4b",
    wall: "#cfe6c4",
    glow: "#a5dc88",
    brow: "#8d868f",
    back: (
      <>
        <circle cx="160" cy="52" r="25" />
        <path d="M100 156C92 92 120 66 160 66s68 26 60 90c-6 16-12 20-18 20h-84c-6 0-12-4-18-20Z" />
      </>
    ),
    over: <path d="M108 142c-2-48 16-74 52-74s54 26 52 74c-8-26-26-40-52-42-26 2-44 16-52 42Z" />,
    torso: (
      <>
        <path d="M184 234c50 14 92 34 106 86l4 116H76c22-90 70-150 108-202Z" fill="#e6b24a" />
        <path d="M184 234c-38 52-86 112-108 202" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="5" />
        <g fill="none" stroke="#33262a" strokeWidth="4">
          <circle cx="139" cy="150" r="16" />
          <circle cx="181" cy="150" r="16" />
          <path d="M155 149q5-4 10 0" />
        </g>
      </>
    ),
  },
  dev: {
    skin: "#8d5736",
    shade: "#744426",
    hair: "#17120f",
    top: "#e2a02c",
    wall: "#c5dcfa",
    glow: "#7fb8ff",
    over: (
      <g>
        {[
          [112, 118, 17], [120, 96, 19], [138, 80, 20], [160, 74, 21], [182, 80, 20], [200, 96, 19], [208, 118, 17], [140, 98, 16], [180, 98, 16], [160, 92, 18],
        ].map(([x, y, r]) => (
          <circle key={`${x}${y}`} cx={x} cy={y} r={r} />
        ))}
      </g>
    ),
    torso: (
      <>
        <path d="M118 240c4 34 80 34 84 0l14 8c-6 48-106 48-112 0Z" fill="#c4861b" />
        <path d="M144 274v30M176 274v30" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      </>
    ),
  },
  farah: {
    skin: "#d3a079",
    shade: "#ba845c",
    hair: "#7d3f63",
    top: "#4a2c52",
    wall: "#f4cfdf",
    glow: "#ff9cc4",
    brow: "#3a2420",
    back: <path d="M88 164C78 88 112 52 160 52s82 36 72 112c-4 40 12 64 24 92-34 34-158 34-192 0 12-28 28-52 24-92Z" />,
    over: <path fillRule="evenodd" d="M92 160C84 92 114 58 160 58s76 34 68 102c-6 46-34 74-68 74s-62-28-68-74Zm68-64c-30 0-45 22-45 54s18 60 45 60 45-28 45-60-15-54-45-54Z" />,
    torso: <path d="M112 200c18 32 78 32 96 0 26 24 38 40 42 84-46 26-134 26-180 0 4-44 16-60 42-84ZM96 226c30 34 98 34 128 0 14 26 22 40 26 58-46 26-134 26-180 0 4-18 12-32 26-58Z" fill="#8d4a71" />,
  },
};
export const glowOf = (id: PersonId) => LOOKS[id].glow;

const ROOM: Record<PersonId, ReactNode> = {
  you: <Shelf y={112} c={["#6d49b8", "#e0705a", "#f7c86a", "#2f6d4b", "#8a78c9"]} />,
  kabir: <Plant x={262} c="#2d8a80" />,
  asha: (
    <g>
      <rect x="228" y="44" width="70" height="92" rx="4" fill="#fff" fillOpacity=".7" />
      <circle cx="263" cy="78" r="17" fill="#e0705a" />
      <path d="M236 128c10-26 44-26 54 0Z" fill="#f7c86a" />
    </g>
  ),
  sunita: <Shelf y={150} c={["#b3533f", "#e6b24a", "#2f6d4b", "#5f8fbf", "#d98a5f"]} />,
  dev: (
    <g fill="#fff" fillOpacity=".75">
      <path d="M232 128V78a33 33 0 0 1 66 0v50Z" />
      <path d="M265 45v83M232 90h66" stroke="#c5dcfa" strokeWidth="4" />
    </g>
  ),
  farah: <Plant x={52} c="#b9607f" />,
};

/** A drawn portrait. It fills its box like a video would. */
export function Portrait({ id, talking = false, frame = "near" }: { id: PersonId; talking?: boolean; frame?: "near" | "far" | "close" }) {
  const p = LOOKS[id];
  return (
    <svg className="cl-face" viewBox={{ near: "0 0 320 320", far: "-90 -34 500 454", close: "84 44 152 190" }[frame]} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" data-talking={talking || undefined}>
      <rect x="-400" y="-200" width="1120" height="900" fill={p.wall} />
      {frame !== "close" && ROOM[id]}
      <g className="cl-face__body">
        <g fill={p.hair}>{p.back}</g>
        <path d="M134 186h52v58c0 14-52 14-52 0Z" fill={p.shade} />
        <path d="M30 420C30 290 66 256 124 240c10 16 62 16 72 0 58 16 94 50 94 180Z" fill={p.top} />
        {id !== "farah" && (
          <g fill={p.shade}>
            <ellipse cx="107" cy="154" rx="9" ry="13" />
            <ellipse cx="213" cy="154" rx="9" ry="13" />
          </g>
        )}
        <path d="M107 142c0-38 20-58 53-58s53 20 53 58c0 46-22 76-53 76s-53-30-53-76Z" fill={p.skin} />
        <g fill={p.hair}>{p.over}</g>
        {p.torso}
        <g fill="none" stroke={p.brow ?? p.hair} strokeWidth="4.5" strokeLinecap="round">
          <path d="M129 132q10-6 20-2M171 130q10-4 20 2" />
        </g>
        <g className="cl-face__eyes" fill="#1c1516">
          <ellipse cx="139" cy="150" rx="4.6" ry="5.6" />
          <ellipse cx="181" cy="150" rx="4.6" ry="5.6" />
        </g>
        <path d="M160 154q6 14-3 17" fill="none" stroke={p.shade} strokeWidth="3.6" strokeLinecap="round" />
        <path className="cl-face__smile" d="M145 188q15 12 30 0" fill="none" stroke="#5e2a25" strokeWidth="4.2" strokeLinecap="round" />
        <path className="cl-face__mouth" d="M146 186q14-4 28 0-2 16-14 16t-14-16Z" fill="#5e2a25" />
      </g>
    </svg>
  );
}

/** A small round portrait for lists. */
export function Face({ id, size = 40 }: { id: PersonId; size?: number }) {
  return (
    <span className="cl-round" style={{ width: size, height: size }} aria-hidden="true">
      <Portrait id={id} frame="close" />
    </span>
  );
}
