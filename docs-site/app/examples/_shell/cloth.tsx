import { useId } from "react";

// Small squares of printed cloth, so the products in the examples look like what the studio sells.
const PRINTS = {
  indigo: { ground: "#24356b", ink: "#e9edf7", d: <><circle cx="6" cy="6" r="2.2" /><circle cx="0" cy="0" r="1.2" /><circle cx="12" cy="0" r="1.2" /><circle cx="0" cy="12" r="1.2" /><circle cx="12" cy="12" r="1.2" /></> },
  madder: { ground: "#8c2f28", ink: "#f3d9cf", d: <path d="M6 1l2.5 5L6 11 3.5 6z" /> },
  turmeric: { ground: "#c98a1b", ink: "#fff4d8", d: <path d="M0 5.4h12v1.2H0zM5.4 0h1.2v12H5.4z" /> },
  leaf: { ground: "#2f5d49", ink: "#dcebe2", d: <path d="M2 10C2 5 5 2 10 2c0 5-3 8-8 8z" /> },
  kora: { ground: "#d9d3c7", ink: "#8b8271", d: <path d="M0 2.6h12v.8H0zM0 8.6h12v.8H0z" /> },
} as const;

export type ClothPrint = keyof typeof PRINTS;

export const printFor = (item: string): ClothPrint =>
  /indigo|dabu/i.test(item) ? "indigo" : /quilt|kurta/i.test(item) ? "madder" : /runner|bagru/i.test(item) ? "turmeric" : /stole/i.test(item) ? "leaf" : "kora";

export function Cloth({ print, size = 40 }: { print: ClothPrint; size?: number | string }) {
  const p = PRINTS[print];
  const id = useId();
  return (
    <svg className="cloth" width={size} height={size} aria-hidden="true" focusable="false">
      <defs>
        <pattern id={id} width="12" height="12" patternUnits="userSpaceOnUse" fill={p.ink}>
          {p.d}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={p.ground} />
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
