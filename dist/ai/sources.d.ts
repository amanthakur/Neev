import { type ComponentProps } from "react";
import type { Source } from "./types.ts";
/** A numbered citation inside an answer. It links to the source, and names it on hover and focus. */
export declare function Citation({ index, source }: {
    index: number;
    source: Source;
}): import("react").JSX.Element;
/** Where an answer came from, numbered to match its citations, with the supporting words highlighted.
 *  People can check any claim in one click. */
export declare function SourceList({ sources, label, className, ...props }: ComponentProps<"section"> & {
    sources: Source[];
    label?: string;
}): import("react").JSX.Element | null;
