import { type ReactNode } from "react";
import { type RenderPart } from "./chat.tsx";
import { type PromptSuggestion } from "./parts.tsx";
import type { Responder } from "./types.ts";
export type ChatbotProps = {
    respond: Responder;
    /** The assistant's name, like "Ask Indigo". */
    title?: string;
    /** A line under the title. Say it is AI. */
    subtitle?: string;
    /** The first thing people read when they open it. */
    greeting?: ReactNode;
    suggestions?: PromptSuggestion[];
    /** What it will not do, stated up front. */
    limits?: string[];
    /** Text on the launcher button. */
    launcherLabel?: string;
    attachments?: boolean | string;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** Hide the floating launcher and open it yourself with `open`. */
    hideLauncher?: boolean;
    /** Draws part kinds Neev doesn't know. */
    renderPart?: RenderPart;
    className?: string;
};
/** A support or help assistant that floats in the corner of any app. It opens beside the page
 *  without blocking it, and Escape closes it and returns focus to where you were. */
export declare function Chatbot({ respond, title: titleProp, subtitle: subtitleProp, greeting: greetingProp, suggestions, limits, launcherLabel: launcherLabelProp, attachments, open, defaultOpen, onOpenChange, hideLauncher, renderPart, className, }: ChatbotProps): import("react").JSX.Element;
