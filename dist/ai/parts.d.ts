import { type ComponentProps, type ReactNode } from "react";
import { type IconSource } from "../lib/icons.tsx";
import type { AgentStep } from "./types.ts";
/** The assistant's mark: Neev's arch on its black tile. Pass your own mark as children. Use it
 *  where people need to know who they are talking to, not beside every sentence. */
export declare function AiMark({ size, className, label, children }: {
    size?: "sm" | "md" | "lg";
    className?: string;
    label?: string;
    children?: ReactNode;
}): import("react").JSX.Element;
/** Says that something was made with AI, and that it can be wrong. Put it next to AI output. */
export declare function AiLabel({ children: childrenProp, note: noteProp, className, }: {
    children?: ReactNode;
    /** The longer explanation, shown on hover and focus. */
    note?: string;
    className?: string;
}): import("react").JSX.Element;
/** What the AI is doing right now. Say what is actually happening: "Reading 3 contracts", not
 *  "Processing". Screen readers hear it as a polite status. */
export declare function AiStatus({ children: childrenProp, className }: {
    children?: ReactNode;
    className?: string;
}): import("react").JSX.Element;
/** The model's reasoning, folded away. Open while it streams, then it folds and says how long it took. */
export declare function Reasoning({ children, durationMs, streaming, className }: {
    children: string;
    durationMs?: number;
    streaming?: boolean;
    className?: string;
}): import("react").JSX.Element;
/** What an agent did, step by step: searching, reading, calling tools. Failed steps say why. */
export declare function AgentSteps({ steps, label: labelProp, className }: {
    steps: AgentStep[];
    label?: string;
    className?: string;
}): import("react").JSX.Element | null;
export type ConfidenceLevel = "high" | "medium" | "low";
/** How sure the AI is, in plain words, and why. A score or a meter looks exact when it isn't, so
 *  give the reason and a way to check. */
export declare function Confidence({ level, label, reason, action, className, }: {
    level: ConfidenceLevel;
    /** Your own words for the level. Defaults to “Sure”, “Fairly sure” or “Not sure”. */
    label?: string;
    /** Why, in a sentence: "Clause 14.1 can be read two ways." */
    reason?: ReactNode;
    /** A way to check or do it by hand, such as a button. */
    action?: ReactNode;
    className?: string;
}): import("react").JSX.Element;
export type ApprovalFact = {
    label: string;
    value: ReactNode;
};
export type ApprovalState = "pending" | "approved" | "rejected";
export type ApprovalCardProps = Omit<ComponentProps<"section">, "title"> & {
    /** What the AI wants to do, as a verb: "Send 3 renewal reminders". */
    title: ReactNode;
    description?: ReactNode;
    /** The details to check: recipients, a draft, a list of changes. */
    children?: ReactNode;
    /** What people check before they say yes, one line each: total, who gets it, when. */
    facts?: ApprovalFact[];
    /** "irreversible" adds a warning that it cannot be undone. */
    risk?: "reversible" | "irreversible";
    state?: ApprovalState;
    onApprove?: () => void;
    onReject?: () => void;
    /** Lets people change the details before approving. */
    onEdit?: () => void;
    editLabel?: string;
    approveLabel?: string;
    rejectLabel?: string;
    /** Said after approval, like "Sent. You can undo for 30 days." */
    approvedMessage?: ReactNode;
    rejectedMessage?: ReactNode;
};
/** AI suggests, people decide. Anything that matters waits here for a person to approve, change or
 *  turn it down, and the card says clearly what happened next. */
export declare function ApprovalCard({ title, description, children, facts, risk, state, onApprove, onReject, onEdit, editLabel: editLabelProp, approveLabel: approveLabelProp, rejectLabel: rejectLabelProp, approvedMessage: approvedMessageProp, rejectedMessage: rejectedMessageProp, className, ...props }: ApprovalCardProps): import("react").JSX.Element;
export type PromptSuggestion = {
    /** The text sent when picked. */
    prompt: string;
    /** Shorter text to show, if different. */
    label?: string;
    icon?: IconSource;
};
/** Suggested prompts, so nobody has to guess what to type, and the limits stated plainly. */
export declare function PromptSuggestions({ suggestions, onPick, limits, layout, label: labelProp, className, }: {
    suggestions: PromptSuggestion[];
    onPick: (prompt: string) => void;
    /** Things the assistant will not do, shown after the suggestions: "Can’t give legal advice". */
    limits?: string[];
    /** list: rows with a line between them. chips: small buttons in a row. grid: two columns. */
    layout?: "list" | "chips" | "grid";
    label?: string;
    className?: string;
}): import("react").JSX.Element;
