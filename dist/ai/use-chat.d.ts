import type { Attachment, ChatMessage, Responder } from "./types.ts";
export type ChatStatus = "idle" | "streaming";
export type UseChatOptions = {
    respond: Responder;
    initialMessages?: ChatMessage[];
    /** Called when the responder throws. The message shows the error either way. */
    onError?: (error: unknown) => void;
    /** Called when a reply finishes, for saving the conversation. */
    onFinish?: (messages: ChatMessage[]) => void;
};
export type UseChat = {
    messages: ChatMessage[];
    status: ChatStatus;
    /** What the AI says it is doing right now, if anything. */
    activity?: string;
    send: (text: string, attachments?: Attachment[]) => void;
    /** Stops the reply that is streaming. What arrived so far stays. */
    stop: () => void;
    /** Asks again for the last reply. */
    retry: () => void;
    /** Changes a message of yours and asks again from there. Later messages are replaced. */
    edit: (id: string, text: string) => void;
    setFeedback: (id: string, feedback: "up" | "down" | undefined) => void;
    /** Starts a new, empty conversation. */
    clear: () => void;
    setMessages: (messages: ChatMessage[]) => void;
};
/** The state behind every Neev chat: messages, streaming, stop, retry and edit. Bring your own AI
 *  through `respond`. */
export declare function useChat({ respond, initialMessages, onError, onFinish }: UseChatOptions): UseChat;
