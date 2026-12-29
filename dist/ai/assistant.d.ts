import { type ReactNode } from "react";
import { type RenderPart, type SlashCommand } from "./chat.tsx";
import { type PromptSuggestion } from "./parts.tsx";
import type { ChatMessage, Responder } from "./types.ts";
export type Conversation = {
    id: string;
    title: string;
    messages: ChatMessage[];
    updatedAt: number;
};
export type ModelOption = {
    id: string;
    label: string; /** What it is good at. */
    description?: string;
    badge?: string;
    disabled?: boolean;
};
export type AssistantChatProps = {
    /** Your AI. It also receives the chosen model as `options.model`. */
    respond: Responder;
    assistantName?: string;
    /** The headline on a new chat. */
    greeting?: ReactNode;
    /** Shown under the headline: what is waiting for people, such as NeedsYou. */
    start?: ReactNode;
    /** Your own mark, above the chats. Defaults to AiMark. */
    mark?: ReactNode;
    suggestions?: PromptSuggestion[];
    limits?: string[];
    /** Models people can choose between. Leave out to hide the picker. */
    models?: ModelOption[];
    defaultModel?: string;
    attachments?: boolean | string;
    /** Keeps conversations in this browser under this key, so they survive a reload. */
    storageKey?: string;
    initialConversations?: Conversation[];
    /** Open this one first, instead of a new chat. */
    defaultConversation?: string;
    disclaimer?: ReactNode;
    /** The level of the chat title. Use 2 when the assistant sits inside a page that has its own h1. */
    headingLevel?: 1 | 2;
    /** Draws part kinds Neev doesn't know. Built-in kinds draw themselves. */
    renderPart?: RenderPart;
    /** Commands that open when people type “/”. */
    commands?: SlashCommand[];
    className?: string;
};
/** A full-page AI assistant: conversation history, a model picker, streaming answers with reasoning,
 *  steps and sources, attachments, stop, retry, edit and feedback. Plug in your AI with `respond`. */
export declare function AssistantChat({ respond, assistantName: assistantNameProp, greeting: greetingProp, start, mark, suggestions, limits, models, defaultModel, attachments, storageKey, initialConversations, defaultConversation, disclaimer: disclaimerProp, headingLevel, renderPart, commands, className, }: AssistantChatProps): import("react").JSX.Element;
