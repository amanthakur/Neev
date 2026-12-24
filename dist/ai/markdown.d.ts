import type { Source } from "./types.ts";
import { CodeBlock } from "../components/code.tsx";
export { CodeBlock };
export type MarkdownProps = {
    /** Markdown from the model. Raw HTML is shown as text and never run. */
    children: string;
    /** Turns [1], [2]… into citations that point at these sources. */
    sources?: Source[];
    /** The level of the largest heading in the text, so the page's outline has no gaps. h3 by default. */
    headingLevel?: 2 | 3 | 4 | 5;
    className?: string;
};
/** Renders an AI answer: paragraphs, headings, lists, quotes, tables, code blocks with copy, links and
 *  citations. It builds React elements, never HTML, so model output cannot run script. */
export declare function Markdown({ children, sources, headingLevel, className }: MarkdownProps): import("react").JSX.Element;
