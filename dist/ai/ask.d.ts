import { type ReactNode } from "react";
import { type IconSource } from "../lib/icons.tsx";
import type { ModelOption } from "./assistant.tsx";
import type { Attachment } from "./types.ts";
import { type Recording } from "../lib/voice.ts";
/** Something people can point at with “@”: a call, an order, a file, a person. */
export type Mention = {
    id: string;
    label: string;
    /** A quiet detail after the name, like “Today”. */
    meta?: string;
    icon?: IconSource;
    /** Things with the same group are listed together. */
    group?: string;
    href?: string;
};
/** The small label a mention becomes inside the message. */
export declare function MentionTag({ mention, onRemove, className }: {
    mention: Mention;
    onRemove?: () => void;
    className?: string;
}): import("react").JSX.Element;
/** The list that opens on “@”. The text box keeps the focus; `active` is the row it points at. */
export declare function MentionList({ id, items, query, active, onPick, side, className }: {
    id: string;
    items: Mention[];
    query?: string;
    active: number;
    onPick: (m: Mention) => void;
    side?: "top" | "bottom";
    className?: string;
}): import("react").JSX.Element;
export type Idea = {
    prompt: string; /** Shorter words for the button. */
    label?: string;
    icon?: IconSource;
};
/** What to ask next, in one line that scrolls sideways. */
export declare function IdeaStrip({ ideas, onPick, label: labelProp, className }: {
    ideas: Idea[];
    onPick: (prompt: string) => void;
    label?: string;
    className?: string;
}): import("react").JSX.Element;
/** Turns what somebody pasted into a web address, or null when it isn't one. */
export declare function readLink(text: string): Mention | null;
export type DropAreaProps = {
    onFiles: (files: File[]) => void;
    /** Lets people add a web address. */
    onLink?: (link: Mention) => void;
    /** Types to accept, like "image/*,.pdf". */
    accept?: string;
    title?: string;
    /** What it takes, in a few words. */
    hint?: string;
    /** Something is being held over it. AskComposer sets this; on its own the area works it out. */
    over?: boolean;
    onClose?: () => void;
    /** More ways to add something, as buttons. */
    children?: ReactNode;
    className?: string;
};
/** The doorway for files. The arch opens while something is held over it. Dragging is never the only way. */
export declare function DropArea({ onFiles, onLink, accept, title: titleProp, hint: hintProp, over: given, onClose, children, className }: DropAreaProps): import("react").JSX.Element;
export type RecordingBarProps = {
    state: "asking" | "recording" | "paused";
    /** Seconds so far. */
    elapsed: number;
    /** The live sound, from useMicrophone or useRecorder. */
    analyser?: AnalyserNode | null;
    /** Drawn when there is no live sound, from 0 to 1. */
    peaks?: number[];
    /** What went wrong, and what to do about it. */
    error?: string | null;
    onCancel: () => void;
    onPause: () => void;
    onResume: () => void;
    onDone: () => void;
    doneLabel?: string;
    className?: string;
};
/** A note being recorded, in one line: cancel, the time, the sound, pause, and use it. */
export declare function RecordingBar({ state, elapsed, analyser, peaks, error, onCancel, onPause, onResume, onDone, doneLabel: doneLabelProp, className }: RecordingBarProps): import("react").JSX.Element;
export type AskTool = {
    id: string;
    label: string;
    icon: IconSource;
    description?: string;
};
/** Everything that goes with the words. */
export type AskExtras = {
    mentions: Mention[];
    /** Files, photos and voice notes. */
    files: Attachment[];
    /** Ids of the tools that were on. */
    tools: string[];
    model?: string;
};
export type AskComposerProps = {
    onSend: (text: string, extras: AskExtras) => void;
    /** The AI is answering: Send becomes Stop. */
    busy?: boolean;
    onStop?: () => void;
    placeholder?: string;
    /** Names the text box for screen readers. */
    label?: string;
    /** What “@” offers. */
    mentions?: Mention[];
    models?: ModelOption[];
    defaultModel?: string;
    /** Tools for the next message. The first two sit in the bar, all of them in the menu. */
    tools?: AskTool[];
    defaultTools?: string[];
    /** What to ask next. They take the place of the tools until people type or close them. */
    ideas?: Idea[];
    /** Lets people add files and links. A string limits the types, like "image/*,.pdf". */
    attachments?: boolean | string;
    /** Lets people record a note. It goes with the message as a file, or as text with `transcribe`. */
    voice?: boolean;
    /** Turns a recording into words. The words land in the box, where people can change them. */
    transcribe?: (recording: Recording) => Promise<string>;
    maxSeconds?: number;
    /** Starts a spoken conversation. While the box is empty, Send becomes the button for it. */
    onTalk?: () => void;
    /** One line until somebody uses it. Good at the foot of a page. */
    compact?: boolean;
    /** Start with this in the box. */
    defaultText?: string;
    defaultMentions?: Mention[];
    /** Start with the files doorway open. */
    defaultMode?: "write" | "add";
    /** A short line under the box. Say that AI can be wrong. */
    disclaimer?: ReactNode;
    disabled?: boolean;
    autoFocus?: boolean;
    className?: string;
};
/** One box that changes shape. People write in it, point at things with “@”, drop files on it, and
 *  talk to it, and what they were doing is still there when it changes back. */
export declare function AskComposer({ onSend, busy, onStop, placeholder: placeholderProp, label: labelProp, mentions, models, defaultModel, tools, defaultTools, ideas, attachments, voice, transcribe, maxSeconds, onTalk, compact, defaultText, defaultMentions, defaultMode, disclaimer, disabled, autoFocus, className, }: AskComposerProps): import("react").JSX.Element;
