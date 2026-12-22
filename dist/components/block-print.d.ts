import type { ComponentProps } from "react";
/** One carved block. Each is drawn on a 100 by 100 square, in two inks: a is the shape, b the detail. */
export declare const BLOCKS: {
    readonly arch: {
        readonly a: "M18 100V50a32 32 0 0 1 64 0v50z";
        readonly b: "M36 100V52a14 14 0 0 1 28 0v48z";
    };
    readonly cup: {
        readonly a: "M18 0v50a32 32 0 0 0 64 0V0z";
        readonly b: "M50 38a12 12 0 1 0 0 24 12 12 0 0 0 0-24z";
    };
    readonly petal: {
        readonly a: "M50 50C50 22 28 4 4 4c0 24 18 46 46 46zM50 50C78 50 96 28 96 4 72 4 50 22 50 50zM50 50c0 28 22 46 46 46 0-24-18-46-46-46zM50 50C22 50 4 72 4 96c24 0 46-18 46-46z";
        readonly b: "M50 42a8 8 0 1 0 0 16 8 8 0 0 0 0-16z";
    };
    readonly rain: {
        readonly a: "M0 100a50 50 0 0 1 100 0H84a34 34 0 0 0-68 0zM30 100a20 20 0 0 1 40 0z";
        readonly b: "M0 50a50 50 0 0 1 100 0H84a34 34 0 0 0-68 0zM30 50a20 20 0 0 1 40 0z";
    };
    readonly steps: {
        readonly a: "M0 100.5V75h25V50h25V25h25V0h25.5v100.5z";
        readonly b: "M24 14a10 10 0 1 0 0 20 10 10 0 0 0 0-20z";
    };
};
export type BlockPrintMotif = keyof typeof BLOCKS;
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
export declare function BlockPrint({ columns, rows, tone, motif, stamp, className, ...props }: BlockPrintProps): import("react").JSX.Element;
