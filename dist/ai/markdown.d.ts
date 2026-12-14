import type { Source } from "./types.ts";
/** A code block with its language and a copy button. */
export declare function CodeBlock({ code, language, className }: {
    code: string;
    language?: string;
    className?: string;
}): import("react").JSX.Element;
export type MarkdownProps = {
    /** Markdown from the model. Raw HTML is shown as text and never run. */
    children: string;
    /** Turns [1], [2]… into citations that point at these sources. */
    sources?: Source[];
    className?: string;
};
/** Renders an AI answer: paragraphs, headings, lists, quotes, tables, code blocks with copy, links and
 *  citations. It builds React elements, never HTML, so model output cannot run script. */
export declare function Markdown({ children, sources, className }: MarkdownProps): import("react").JSX.Element;
