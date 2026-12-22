import type { ChatChunk, ChatMessage, Responder, Source, AgentStep } from "./types.ts";

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason);
    const t = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      clearTimeout(t);
      reject(signal.reason);
    }, { once: true });
  });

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
  script?: (ChatChunk | { wait: number })[];
};

/** A pretend AI for prototypes, demos and tests. It streams a reply word by word, with optional
 *  reasoning, steps and sources. Pass a function to choose the reply from the conversation. */
export function createMockResponder(
  reply: MockReply | ((messages: ChatMessage[]) => MockReply),
  { speed = 18 }: { speed?: number } = {},
): Responder {
  return async function* mock(messages, { signal }): AsyncIterable<ChatChunk> {
    const r = typeof reply === "function" ? reply(messages) : reply;
    for (const item of r.script ?? []) {
      if (typeof item === "object" && "wait" in item) await wait(item.wait, signal);
      else yield item;
    }
    for (const line of r.status ?? []) {
      yield { type: "status", text: line };
      await wait(speed * 25, signal);
    }
    for (const step of r.steps ?? []) {
      yield { type: "step", step: { ...step, status: "running" } };
      await wait(speed * 20, signal);
      yield { type: "step", step: { ...step, status: "done" } };
    }
    if (r.reasoning) {
      for (const word of r.reasoning.split(/(?<=\s)/)) {
        yield { type: "reasoning", text: word };
        await wait(speed / 2, signal);
      }
    }
    if (r.sources) yield { type: "sources", sources: r.sources };
    if (r.followUps) yield { type: "followUps", followUps: r.followUps };
    for (const word of r.text.split(/(?<=\s)/)) {
      yield word;
      await wait(speed, signal);
    }
  };
}

export type TextStreamOptions = {
  /** Your API route. It receives { messages: [{ role, content }] } as JSON. */
  url: string;
  headers?: Record<string, string>;
  /** Add fields to the request body, like a model name. */
  body?: Record<string, unknown>;
};

/** Connects to an endpoint that streams plain text back, which most AI SDKs can return. Keep your
 *  API keys on the server: this runs in the browser. */
export function textStreamResponder({ url, headers, body }: TextStreamOptions): Responder {
  return async function* stream(messages, { signal }): AsyncIterable<ChatChunk> {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify({ ...body, messages: messages.map(({ role, content }) => ({ role, content })) }),
      signal,
    });
    if (!res.ok || !res.body) throw new Error(`The assistant could not answer (${res.status}). Try again in a moment.`);
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      yield decoder.decode(value, { stream: true });
    }
  };
}
