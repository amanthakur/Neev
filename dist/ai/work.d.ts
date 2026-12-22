import { type ReactNode } from "react";
/** Four small printing blocks that stamp in one after another while work goes on. Decoration only:
 *  the words beside it carry the meaning. */
export declare function WorkMark({ progress, className }: {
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
    /** Finished. The blocks become a tick; say what was done in `children`. */
    done?: boolean;
    className?: string;
};
/** Says what the AI is doing now. The blocks print in turn while it works, and rest when it stops. */
export declare function WorkIndicator({ children, progress, startedAt, done, className }: WorkIndicatorProps): import("react").JSX.Element;
