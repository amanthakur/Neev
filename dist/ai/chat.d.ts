import { type ComponentProps, type ReactNode } from "react";
import { type IconSource } from "../lib/icons.tsx";
import type { Attachment, ChatMessage, MessagePart } from "./types.ts";
/** Draws a part kind Neev doesn't know. Return null to skip it. */
export type RenderPart = (part: MessagePart, message: ChatMessage) => ReactNode;
/** Copy, try again, and optional thumbs up or down. Feedback is never required, and a pick is
 *  acknowledged so people know it counted. */
export declare function MessageActions({ message, onRetry, onFeedback, className, }: {
    message: ChatMessage;
    onRetry?: () => void;
    onFeedback?: (value: "up" | "down" | undefined) => void;
    className?: string;
}): import("react").JSX.Element;
export type MessageProps = {
    message: ChatMessage;
    /** The assistant's name, read before each reply. */
    assistantName?: string;
    /** A picture and name beside each reply. Use it when several agents answer in one chat. */
    avatar?: ReactNode;
    /** What the AI is doing, while this message streams. */
    activity?: string;
    /** Show retry and the actions on this message (usually the last reply). */
    isLast?: boolean;
    onRetry?: () => void;
    onEdit?: (text: string) => void;
    onFeedback?: (value: "up" | "down" | undefined) => void;
    /** The level of the largest heading in an answer. h3 by default. */
    headingLevel?: 2 | 3 | 4;
    /** Draws part kinds Neev doesn't know. */
    renderPart?: RenderPart;
    className?: string;
};
/** One turn of a conversation. People's messages sit on the right in a quiet bubble. Replies use the
 *  whole column, like a page, with their steps, sources and actions. */
export declare function Message({ message, assistantName: assistantNameProp, avatar, activity, isLast, onRetry, onEdit, onFeedback, renderPart, headingLevel, className }: MessageProps): import("react").JSX.Element;
export type ChatThreadProps = Omit<ComponentProps<"div">, "children"> & {
    messages: ChatMessage[];
    activity?: string;
    assistantName?: string;
    avatar?: ReactNode;
    onRetry?: () => void;
    onEdit?: (id: string, text: string) => void;
    onFeedback?: (id: string, value: "up" | "down" | undefined) => void;
    /** Shown when there are no messages yet: a greeting and suggestions. */
    empty?: ReactNode;
    /** Names the conversation for screen readers. */
    label?: string;
    /** The level of the largest heading in an answer. h3 by default. */
    headingLevel?: 2 | 3 | 4;
    /** Draws part kinds Neev doesn't know. */
    renderPart?: RenderPart;
};
/** The scrolling conversation. It follows a streaming reply while you are at the bottom, leaves you
 *  alone when you scroll up, and offers a button back to the latest message. Screen readers hear
 *  each reply once, when it is complete, instead of every word as it streams. */
export declare function ChatThread({ messages, activity, assistantName: assistantNameProp, avatar, onRetry, onEdit, onFeedback, renderPart, empty, label: labelProp, headingLevel, className, ...props }: ChatThreadProps): import("react").JSX.Element;
/** A command people pick by typing “/” at the start of the message. */
export type SlashCommand = {
    id: string;
    /** What people type after the slash, and see: “summarise”. */
    label: string;
    description?: string;
    icon?: IconSource;
    /** The text that replaces “/command” in the box. */
    insert: string;
};
export type ChatComposerProps = {
    onSend: (text: string, attachments: Attachment[]) => void;
    /** Commands that open when people type “/” at the start. */
    commands?: SlashCommand[];
    /** While true, the send button becomes Stop. */
    busy?: boolean;
    onStop?: () => void;
    placeholder?: string;
    /** Names the text box for screen readers. */
    label?: string;
    /** Lets people attach files. Pass the accepted types, like "image/*,.pdf", or true for any. */
    attachments?: boolean | string;
    /** Controls beside the send button, like a model picker. */
    tools?: ReactNode;
    /** A short line under the composer. Say that AI can be wrong. */
    disclaimer?: ReactNode;
    /** Start with this text, for example from a picked suggestion. Change `draftKey` to set it again. */
    draft?: string;
    draftKey?: string | number;
    disabled?: boolean;
    autoFocus?: boolean;
    className?: string;
};
/** Where people write to the AI. Enter sends, Shift+Enter starts a new line, and Escape stops a reply
 *  that is streaming. The box grows with the text. */
export declare function ChatComposer({ onSend, busy, onStop, placeholder: placeholderProp, label: labelProp, attachments, tools, disclaimer: disclaimerProp, draft, draftKey, disabled, autoFocus, commands, className, }: ChatComposerProps): import("react").JSX.Element;
