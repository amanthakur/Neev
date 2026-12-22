import { type ReactNode } from "react";
/** Neev's doorway as a thin line. While work goes on, a stroke travels over it; when you know how far
 *  it has got, the stroke fills to match. Decoration only: the words beside it carry the meaning. */
export declare function WorkMark({ progress, className }: {
    progress?: number;
    className?: string;
}): import("react").JSX.Element;
export type StepState = "pending" | "running" | "done" | "error" | "skipped" | "waiting";
/** The mark in front of a step, the same everywhere agents report: a tick for done, a dot with a soft
 *  ring for now, a small circle for later. Say the state in words too, for screen readers. */
export declare function StepMark({ status, progress, className }: {
    status: StepState; /** How far the running step has got, from 0 to 1. */
    progress?: number;
    className?: string;
}): import("react").JSX.Element;
export type WorkIndicatorProps = {
    /** What is happening, in plain words: “Reading 3 contracts”. Not “Processing”. */
    children: ReactNode;
    /** How far it has got, from 0 to 1, when you know. */
    progress?: number;
    /** When it began, as Date.now(). Shows how long it has taken. */
    startedAt?: number;
    /** Finished. The arch becomes a tick; say what was done in `children`. */
    done?: boolean;
    className?: string;
};
/** Says what the AI is doing now. A stroke travels over the arch while it works, and becomes a tick when it is done. */
export declare function WorkIndicator({ children, progress, startedAt, done, className }: WorkIndicatorProps): import("react").JSX.Element;
