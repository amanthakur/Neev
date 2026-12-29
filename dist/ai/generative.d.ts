import { type ComponentProps, type ReactNode } from "react";
import { type IconSource } from "../lib/icons.tsx";
export type GeneratingBorderProps = {
    /** True while AI is writing into what's inside. */
    active: boolean;
    children: ReactNode;
    radius?: "sm" | "md" | "lg" | "xl";
    /** Says what is happening, on a small tag at the edge. */
    label?: string;
    className?: string;
};
/** Marks the field, card or document that AI is writing into. A small tag on its edge says so, and
 *  goes away when it stops. For text that arrives as people watch, use WritingInPlace. */
export declare function GeneratingBorder({ active, children, radius, label: labelProp, className }: GeneratingBorderProps): import("react").JSX.Element;
export type AiButtonProps = ComponentProps<"button"> & {
    /** Subtle sits among other buttons; bold is the one AI entry point on a screen. */
    appearance?: "subtle" | "bold";
    size?: "sm" | "md";
    /** Shows that the AI is working; presses do nothing meanwhile. */
    working?: boolean;
    icon?: IconSource;
};
/** A button that starts something AI does: “Summarise notes”, “Draft a reply”. It looks like any
 *  other button, because the words say what people get. While it works, the arch moves. */
export declare function AiButton({ appearance, size, working, icon, className, children, onClick, ...props }: AiButtonProps): import("react").JSX.Element;
export type AiSkillTagProps = {
    /** What the AI used or can use, like “Search orders” or “Read invoices”. */
    children: ReactNode;
    icon?: IconSource;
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
    discardLabel?: string;
    /** While a new version is coming. */
    working?: boolean;
    className?: string;
};
/** An AI suggestion people review before it changes anything: accept it, edit it, ask for another,
 *  or discard it. Nothing changes until they choose. */
export declare function AiSuggestion({ title, children, original, onAccept, onDiscard, onRetry, onEdit, acceptLabel: acceptLabelProp, discardLabel: discardLabelProp, working, className }: AiSuggestionProps): import("react").JSX.Element;
