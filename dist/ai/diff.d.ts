export type DiffPart = {
    type: "same" | "add" | "remove";
    text: string;
};
/** Compares two texts word by word. Neighbouring words of the same kind are joined, removals first. */
export declare function diffWords(before: string, after: string): DiffPart[];
