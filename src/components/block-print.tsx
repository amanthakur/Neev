import type { ComponentProps, CSSProperties } from "react";
import { cx } from "../lib/cx.ts";

/** One carved block. Each is drawn on a 100 by 100 square, in two inks: a is the shape, b the detail. */
export const BLOCKS = {
  arch: { a: "M18 100V50a32 32 0 0 1 64 0v50z", b: "M36 100V52a14 14 0 0 1 28 0v48z" },
  cup: { a: "M18 0v50a32 32 0 0 0 64 0V0z", b: "M50 38a12 12 0 1 0 0 24 12 12 0 0 0 0-24z" },
  petal: {
    a: "M50 50C50 22 28 4 4 4c0 24 18 46 46 46zM50 50C78 50 96 28 96 4 72 4 50 22 50 50zM50 50c0 28 22 46 46 46 0-24-18-46-46-46zM50 50C22 50 4 72 4 96c24 0 46-18 46-46z",
    b: "M50 42a8 8 0 1 0 0 16 8 8 0 0 0 0-16z",
  },
  rain: {
    a: "M0 100a50 50 0 0 1 100 0H84a34 34 0 0 0-68 0zM30 100a20 20 0 0 1 40 0z",
    b: "M0 50a50 50 0 0 1 100 0H84a34 34 0 0 0-68 0zM30 50a20 20 0 0 1 40 0z",
  },
  steps: { a: "M0 100.5V75h25V50h25V25h25V0h25.5v100.5z", b: "M24 14a10 10 0 1 0 0 20 10 10 0 0 0 0-20z" },
} as const;

export type BlockPrintMotif = keyof typeof BLOCKS;

// Motif, then the cloth and the two inks (print tokens 1 to 6). Sixteen tiles, four by four; larger
// prints shift the sheet on each repeat, the way a printer turns the block, so no seam shows.
const SHEET: [BlockPrintMotif, number, number, number][] = [
  ["arch", 2, 4, 1], ["petal", 1, 3, 5], ["rain", 4, 2, 3], ["steps", 3, 1, 6],
  ["steps", 6, 2, 3], ["cup", 3, 6, 2], ["arch", 1, 5, 1], ["petal", 2, 6, 5],
  ["rain", 1, 3, 2], ["arch", 4, 1, 3], ["petal", 6, 2, 3], ["cup", 2, 4, 1],
  ["petal", 5, 1, 6], ["steps", 1, 4, 3], ["cup", 4, 1, 5], ["rain", 2, 4, 3],
];

export type BlockPrintProps = Omit<ComponentProps<"svg">, "children"> & {
  columns?: number;
  rows?: number;
  /** print: the six print colours. quiet: two tints of the accent, for small or busy places. */
  tone?: "print" | "quiet";
  /** Use one motif instead of the mixed sheet. */
  motif?: BlockPrintMotif;
  /** Presses the tiles in one after another, once, when it first appears. */
  stamp?: boolean;
};

/** A sheet of hand-carved printing blocks, for a cover or a launch page. It is decoration, so screen readers skip it.
 *  Use it once on a screen, on a home page, a welcome or an empty state, and never behind text. */
export function BlockPrint({ columns = 4, rows = 4, tone = "print", motif, stamp = false, className, ...props }: BlockPrintProps) {
  const tiles = Array.from({ length: columns * rows }, (_, i) => {
    const x = i % columns;
    const y = Math.floor(i / columns);
    const [m, bg, a, b] = SHEET[((y % 4) * 4 + ((x + Math.floor(y / 4) + Math.floor(x / 4)) % 4)) % 16];
    return { x, y, m: motif ?? m, bg, a, b };
  });
  return (
    <svg
      className={cx("nv-print", className)}
      data-tone={tone}
      data-stamp={stamp || undefined}
      viewBox={`0 0 ${columns * 100} ${rows * 100}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {tiles.map((t, i) => (
        <g key={i} transform={`translate(${t.x * 100} ${t.y * 100})`}>
          {/* A hair wider than its square, so no gap shows between tiles at odd sizes. */}
          <rect width="100.5" height="100.5" fill={tone === "quiet" ? `var(--nv-print-quiet-${((t.x + t.y) % 2) + 1})` : `var(--nv-print-${t.bg})`} />
          <g className="nv-print__block" style={{ "--i": t.x + t.y } as CSSProperties}>
            <path d={BLOCKS[t.m].a} fill={tone === "quiet" ? "var(--nv-print-quiet-3)" : `var(--nv-print-${t.a})`} />
            <path d={BLOCKS[t.m].b} fill={tone === "quiet" ? "var(--nv-print-quiet-1)" : `var(--nv-print-${t.b})`} />
          </g>
        </g>
      ))}
    </svg>
  );
}
