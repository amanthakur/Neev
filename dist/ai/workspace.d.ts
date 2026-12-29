import { type ComponentProps, type ReactNode } from "react";
export type WritingInPlaceProps = Omit<ComponentProps<"div">, "children"> & {
    /** The text so far. */
    text: string;
    /** True while more is coming. */
    writing: boolean;
    /** Faint lines that hold the space for what is still to come. */
    lines?: number;
    /** What is being written: “Writing the description”. */
    label?: ReactNode;
    onStop?: () => void;
};
/** Text that arrives where it will live, with the space it needs already held open, so the page
 *  does not jump. Screen readers hear that it started, and can read the text when it is done. */
export declare function WritingInPlace({ text, writing, lines, label: labelProp, onStop, className, ...props }: WritingInPlaceProps): import("react").JSX.Element;
export type DocumentCanvasProps = Omit<ComponentProps<"section">, "title"> & {
    title: string;
    /** Beside the title: “Version 3”, “Saved”. */
    meta?: ReactNode;
    /** Buttons at the right: Share, Send. */
    actions?: ReactNode;
    /** Shows a close button, for small screens where the canvas covers the chat. */
    onClose?: () => void;
    closeLabel?: string;
    /** What the AI is changing in it right now. */
    working?: ReactNode;
};
/** The document a chat is working on, kept beside the conversation. The chat explains; the canvas
 *  holds the result, so nobody scrolls back through messages to find the latest version. */
export declare function DocumentCanvas({ title, meta, actions, onClose, closeLabel: closeLabelProp, working, className, children, ...props }: DocumentCanvasProps): import("react").JSX.Element;
export type ChangeState = "pending" | "kept" | "undone";
export type ChangeReviewProps = Omit<ComponentProps<"div">, "children"> & {
    before: string;
    after: string;
    state?: ChangeState;
    onKeep?: () => void;
    onUndo?: () => void;
    /** Who made the change. */
    by?: string;
    /** Why, in a few words: “Warmer opening”. */
    reason?: ReactNode;
};
/** One edit to a piece of text, shown word by word inside the text itself. People keep it or undo
 *  it, and can change their mind after. */
export declare function ChangeReview({ before, after, state, onKeep, onUndo, by: byProp, reason, className, ...props }: ChangeReviewProps): import("react").JSX.Element;
export type RunEvent = {
    id: string;
    /** What was done, starting with a verb: “Compared supplier prices”. */
    title: string;
    /** What came of it: “Bagru is 8% cheaper than last month”. */
    detail?: ReactNode;
    /** When, ready to show: “02:14”. */
    time?: string;
    status: "done" | "running" | "waiting" | "failed";
    /** Something to open: the draft, the report. */
    action?: ReactNode;
};
/** What an agent did while nobody was watching, in order, with what came of each step. Put the
 *  decision it is waiting for in `children`, right under the step that needs it. */
export declare function RunHistory({ events, label: labelProp, className, children, ...props }: ComponentProps<"div"> & {
    events: RunEvent[];
    label?: string;
}): import("react").JSX.Element;
export type NeedsYouItem = {
    id: string;
    /** The decision, as a verb: “Approve the reorder to Bagru”. */
    title: string;
    detail?: ReactNode;
    /** Opens it. Pass a function or a link. */
    onSelect?: () => void;
    href?: string;
};
/** The few things waiting for a person. Start an assistant with this instead of a blank box: people
 *  see what is ready before they have to think of a question. */
export declare function NeedsYou({ items, label: labelProp, empty: emptyProp, className }: {
    items: NeedsYouItem[];
    label?: string;
    empty?: ReactNode;
    className?: string;
}): import("react").JSX.Element;
