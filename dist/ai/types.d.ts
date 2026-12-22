import type { IconSource } from "../lib/icons.tsx";
/** Where an answer came from. Shown as a numbered citation and in the source list. */
export type Source = {
    id: string;
    title: string;
    url?: string;
    /** Publisher, file name or section, for example "Clause 9.2, page 14". */
    meta?: string;
    /** A short quote from the source. */
    excerpt?: string;
    /** The words inside `excerpt` that support the answer. They are highlighted. */
    highlight?: string;
};
/** One thing an agent did or is doing: searching, reading a file, calling a tool. */
export type AgentStep = {
    id: string;
    label: string;
    status: "running" | "done" | "error";
    /** A detail line, like "Found 3 contracts" or the error. */
    detail?: string;
};
/** A rich block inside an answer, drawn by a component instead of as text. Built-in kinds:
 *  "thinking" (ThinkingTrace), "tool" (ToolCall), "search" (WebSearch), "tasks" (AgentTaskList),
 *  "progress" (AgentProgress), "weather" (WeatherCard), "stock" (StockCard), "places" (PlacesCard).
 *  `data` holds that component's props. Any other kind goes to the thread's renderPart. */
export type MessagePart = {
    id: string;
    kind: string;
    data?: any;
    /** Above the answer text (the default for work the AI did) or below it (the default for answer cards). */
    placement?: "before" | "after";
};
export type Attachment = {
    id: string;
    name: string;
    size?: number;
    type?: string;
    file?: File; /** Instead of one chosen from the type. */
    icon?: IconSource;
};
export type ChatMessage = {
    id: string;
    role: "user" | "assistant";
    /** Markdown text. */
    content: string;
    status?: "streaming" | "done" | "stopped" | "error";
    /** The model's visible reasoning, shown folded. */
    reasoning?: string;
    /** How long it reasoned, in milliseconds. */
    reasoningMs?: number;
    steps?: AgentStep[];
    sources?: Source[];
    /** Rich blocks: tool calls, searches, answer cards. */
    parts?: MessagePart[];
    attachments?: Attachment[];
    /** What people may want to ask next. AssistantChat shows them above the message box. */
    followUps?: string[];
    error?: string;
    feedback?: "up" | "down";
    createdAt?: number;
};
/** What a responder can stream back. A plain string is a piece of answer text. */
export type ChatChunk = string | {
    type: "text";
    text: string;
} | {
    type: "reasoning";
    text: string;
}
/** What the AI is doing right now, in plain words: "Reading 3 contracts". */
 | {
    type: "status";
    text: string;
}
/** Add a step, or update one with the same id. */
 | {
    type: "step";
    step: AgentStep;
} | {
    type: "sources";
    sources: Source[];
}
/** What people may want to ask next. */
 | {
    type: "followUps";
    followUps: string[];
}
/** Add a rich block, or update one with the same id. Its data is merged with what came before. */
 | {
    type: "part";
    part: MessagePart;
} | {
    type: "error";
    message: string;
};
/** Connects Neev's chat to your AI. Receive the conversation so far; return the reply as a string,
 *  or stream it as an async iterable of chunks. Stop work when `signal` aborts. */
export type Responder = (messages: ChatMessage[], options: {
    signal: AbortSignal;
    model?: string;
}) => Promise<string> | AsyncIterable<ChatChunk>;
