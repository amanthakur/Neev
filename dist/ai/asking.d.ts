import { type ReactNode } from "react";
import { type IconSource } from "../lib/icons.tsx";
export type WebSearchQuery = {
    id: string;
    text: string;
    status: "running" | "done";
};
export type WebResult = {
    id: string;
    title: string;
    url: string;
    snippet?: string;
};
export type WebSearchProps = {
    queries: WebSearchQuery[];
    results: WebResult[];
    /** searching while queries run; done when the results are in. */
    status: "searching" | "done";
    defaultOpen?: boolean;
    className?: string;
};
/** What the assistant searched for and what it found, so people can see where an answer comes from
 *  and open the pages themselves. */
export declare function WebSearch({ queries, results, status, defaultOpen, className }: WebSearchProps): import("react").JSX.Element;
export type QuestionOption = {
    value: string;
    label: string;
    description?: string;
};
export type Question = {
    id: string;
    /** The question, as a question. */
    prompt: string;
    /** single: pick one. multiple: pick any. text: type an answer. */
    type: "single" | "multiple" | "text";
    options?: QuestionOption[];
    /** Adds “Something else” with a text box, for single and multiple. */
    allowOther?: boolean;
    /** Hint for the text box. */
    placeholder?: string;
};
export type QuestionnaireAnswers = Record<string, string | string[]>;
export type QuestionnaireProps = {
    questions: Question[];
    /** Why the assistant is asking, in one line: “A few details so the report fits your shop.” */
    title?: string;
    onSubmit: (answers: QuestionnaireAnswers) => void;
    /** Lets people skip all questions and let the assistant decide. */
    onSkip?: () => void;
    submitLabel?: string;
    className?: string;
};
/** Clarifying questions an assistant asks before it starts, one at a time, with choices where it
 *  can offer them. Every question can be skipped; the assistant should then use a sensible default. */
export declare function Questionnaire({ questions, title, onSubmit, onSkip, submitLabel: submitLabelProp, className }: QuestionnaireProps): import("react").JSX.Element | null;
export type TrayItem = {
    id: string;
    name: string;
    size?: number;
    type?: string;
    /** A picture to show for images. Make it with URL.createObjectURL and revoke it when removed. */
    previewUrl?: string;
    status?: "uploading" | "done" | "error";
    /** From 0 to 1 while uploading. */
    progress?: number;
    error?: string;
};
export type AttachmentTrayProps = {
    items: TrayItem[];
    onRemove?: (id: string) => void;
    /** Names the list. */
    label?: string;
    className?: string;
};
export declare const kindIcon: (type?: string, name?: string) => IconSource;
/** Files waiting to go with a message: pictures as thumbnails, other files as cards with their
 *  type and size, each with upload progress and a remove button. */
export declare function AttachmentTray({ items, onRemove, label: labelProp, className }: AttachmentTrayProps): import("react").JSX.Element | null;
export type WorkingIndicatorProps = {
    /** What is happening now, in plain words: “Reading 3 contracts”. */
    label: ReactNode;
    /** When work started, as Date.now(). Shows a timer. */
    startedAt?: number;
    onStop?: () => void;
    className?: string;
};
/** A line above the composer while the assistant works: what it is doing, for how long, and a Stop
 *  button that is always in reach. */
export declare function WorkingIndicator({ label, startedAt, onStop, className }: WorkingIndicatorProps): import("react").JSX.Element;
export type SavedPrompt = {
    id: string;
    title: string;
    /** The text that goes into the composer. */
    prompt: string;
    category?: string;
    icon?: IconSource;
};
export type PromptLibraryProps = {
    prompts: SavedPrompt[];
    /** Called with the chosen prompt. Put its text in the composer; don't send it for them. */
    onPick: (prompt: SavedPrompt) => void;
    title?: string;
    className?: string;
};
/** Saved prompts and commands, searchable and grouped, for people who ask the same things often. */
export declare function PromptLibrary({ prompts, onPick, title: titleProp, className }: PromptLibraryProps): import("react").JSX.Element;
