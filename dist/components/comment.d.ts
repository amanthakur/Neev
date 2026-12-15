import { type ReactNode } from "react";
export type CommentAction = {
    label: string;
    onClick: () => void;
    pressed?: boolean;
};
export type CommentProps = {
    author: {
        name: string;
        src?: string;
        href?: string;
    };
    /** A small label after the name, like “Author” or “Staff”. */
    role?: ReactNode;
    /** When it was written. Use a <time> with a dateTime for screen readers and search. */
    time?: ReactNode;
    edited?: boolean;
    /** Says who can see it, like “Only visible to the studio team”. */
    restrictedTo?: string;
    children: ReactNode;
    actions?: CommentAction[];
    /** Shows that the comment is being sent. */
    saving?: boolean;
    /** Shows that it failed to send, with actions like Retry and Cancel. */
    error?: {
        message: string;
        actions: CommentAction[];
    };
    /** Replies, as more Comment elements. */
    replies?: ReactNode;
    /** Highlights it, like when someone follows a link straight to it. */
    highlighted?: boolean;
    id?: string;
    className?: string;
};
/** One comment in a discussion, with its author, time, actions and replies. Use a list of them
 *  under an order, a task or a document. */
export declare function Comment({ author, role, time, edited, restrictedTo, children, actions, saving, error, replies, highlighted, id, className }: CommentProps): import("react").JSX.Element;
