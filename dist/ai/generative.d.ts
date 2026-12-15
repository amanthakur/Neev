import { type ComponentProps, type ReactNode } from "react";
import { type IconName } from "../lib/icons.tsx";
export type GeneratingBorderProps = {
    /** True while AI is writing into what's inside. The border turns; at rest it is a plain hairline. */
    active: boolean;
    children: ReactNode;
    radius?: "sm" | "md" | "lg" | "xl";
    /** Says what is happening, for screen readers. Pair it with an AiStatus people can see. */
    label?: string;
    className?: string;
};
/** A border that turns in the AI colours while AI writes into a field, a card or a document, and
 *  settles into a hairline when it stops. It shows where the AI is working, so people know what
 *  will change. Only one at a time on a screen. */
export declare function GeneratingBorder({ active, children, radius, label, className }: GeneratingBorderProps): import("react").JSX.Element;
export type AiButtonProps = ComponentProps<"button"> & {
    /** Subtle sits among other buttons; bold is the one AI entry point on a screen. */
    appearance?: "subtle" | "bold";
    size?: "sm" | "md";
    /** Shows that the AI is working; the button is disabled meanwhile. */
    working?: boolean;
    icon?: IconName;
};
/** A button that starts something AI does: “Summarise”, “Draft reply”, “Ask Neev”. Its gradient
 *  mark says AI before people read the words. Name the result, not the technology. */
export declare function AiButton({ appearance, size, working, icon, className, children, disabled, type, ...props }: AiButtonProps): import("react").JSX.Element;
export type AiSkillTagProps = {
    /** What the AI used or can use, like “Search orders” or “Read invoices”. */
    children: ReactNode;
    icon?: IconName;
    /** Lets people turn the skill off for this request. */
    onRemove?: () => void;
    className?: string;
};
/** Names a skill or tool the AI used or will use, so people can see how it reached an answer and
 *  turn a skill off. Show them by the prompt box, or on a reply. */
export declare function AiSkillTag({ children, icon, onRemove, className }: AiSkillTagProps): import("react").JSX.Element;
export type AiSuggestionProps = {
    /** What it is, like “Suggested reply” or “Shorter description”. */
    title: ReactNode;
    /** The suggested text or content. */
    children: ReactNode;
    /** What it would replace, shown struck through so people can compare. */
    original?: ReactNode;
    onAccept: () => void;
    onDiscard: () => void;
    /** Asks for another version. */
    onRetry?: () => void;
    /** Opens the suggestion for editing before accepting. */
    onEdit?: () => void;
    acceptLabel?: string;
    /** While a new version is coming. */
    working?: boolean;
    className?: string;
};
/** An AI suggestion people review before it changes anything: accept it, edit it, ask for another,
 *  or discard it. Nothing changes until they choose. */
export declare function AiSuggestion({ title, children, original, onAccept, onDiscard, onRetry, onEdit, acceptLabel, working, className }: AiSuggestionProps): import("react").JSX.Element;
