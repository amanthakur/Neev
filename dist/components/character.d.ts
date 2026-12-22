import { type NeevCharacterKind, type NeevMood } from "./brand.tsx";
declare const LOOK: {
    readonly ahead: readonly [0, 0];
    readonly left: readonly [-6, 0];
    readonly right: readonly [6, 0];
    readonly up: readonly [2, -6];
    readonly down: readonly [0, 6];
};
export type NeevCharacterProps = {
    kind?: NeevCharacterKind;
    mood?: NeevMood;
    /** thinking looks up; speaking opens and closes the door. Both stay still with reduced motion. */
    state?: "idle" | "thinking" | "speaking";
    /** Where the eyes point. "pointer" follows the mouse. */
    look?: keyof typeof LOOK | "pointer";
    /** Its height in pixels. */
    size?: number;
    /** A colour of your own for the body. */
    color?: string;
    /** Names it for screen readers. Leave it out when it is only there for warmth. */
    label?: string;
    className?: string;
};
/** One of Neev's four characters. Use one where a page needs a face: nothing here yet, all done, page
 *  not found, an agent that is talking. One on a page is enough. */
export declare function NeevCharacter({ kind, mood, state, look, size, color, label, className }: NeevCharacterProps): import("react").JSX.Element;
export {};
