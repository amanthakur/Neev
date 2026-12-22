import type { ChatChunk, ChatMessage, Responder, Source, AgentStep } from "./types.ts";
export type MockReply = {
    /** The answer, in markdown. */
    text: string;
    reasoning?: string;
    /** Status lines shown while it "works", one after another. */
    status?: string[];
    steps?: Omit<AgentStep, "status">[];
    sources?: Source[];
    /** What people may want to ask next. */
    followUps?: string[];
    /** Chunks to play before the answer text, with pauses: rich parts, status lines, steps.
     *  `{ wait: 600 }` pauses for that many milliseconds. */
    script?: (ChatChunk | {
        wait: number;
    })[];
};
/** A pretend AI for prototypes, demos and tests. It streams a reply word by word, with optional
 *  reasoning, steps and sources. Pass a function to choose the reply from the conversation. */
export declare function createMockResponder(reply: MockReply | ((messages: ChatMessage[]) => MockReply), { speed }?: {
    speed?: number;
}): Responder;
export type TextStreamOptions = {
    /** Your API route. It receives { messages: [{ role, content }] } as JSON. */
    url: string;
    headers?: Record<string, string>;
    /** Add fields to the request body, like a model name. */
    body?: Record<string, unknown>;
};
/** Connects to an endpoint that streams plain text back, which most AI SDKs can return. Keep your
 *  API keys on the server: this runs in the browser. */
export declare function textStreamResponder({ url, headers, body }: TextStreamOptions): Responder;
