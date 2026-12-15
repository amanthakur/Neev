import { type ComponentProps } from "react";
/** A short piece of code inside a sentence, like a file name or a command. */
export declare function Code({ className, ...props }: ComponentProps<"code">): import("react").JSX.Element;
export type CodeBlockProps = {
    code: string;
    /** Shown in the bar, like "tsx" or "bash". */
    language?: string;
    /** A title in the bar instead of the language, like a file name. */
    title?: string;
    showLineNumbers?: boolean;
    /** Lines to highlight: "2-4,7" or [2, 3, 4, 7]. */
    highlight?: string | number[];
    /** Wraps long lines instead of scrolling sideways. */
    wrap?: boolean;
    /** Hides the copy button. */
    hideCopy?: boolean;
    className?: string;
};
/** A block of code with a copy button, optional line numbers and highlighted lines. It shows code
 *  as text, with no colouring, so it is safe for any input. */
export declare function CodeBlock({ code, language, title, showLineNumbers, highlight, wrap, hideCopy, className }: CodeBlockProps): import("react").JSX.Element;
