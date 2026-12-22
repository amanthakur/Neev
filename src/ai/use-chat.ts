"use client";

import { useCallback, useRef, useState } from "react";
import type { Attachment, ChatChunk, ChatMessage, Responder } from "./types.ts";

let counter = 0;
const uid = () => `m${Date.now().toString(36)}${(counter++).toString(36)}`;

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
export function useChat({ respond, initialMessages = [], onError, onFinish }: UseChatOptions): UseChat {
  const [messages, setMessagesState] = useState<ChatMessage[]>(initialMessages);
  const [status, setStatus] = useState<ChatStatus>("idle");
  const [activity, setActivity] = useState<string>();
  const latest = useRef(messages);
  const controller = useRef<AbortController | null>(null);

  const commit = useCallback((next: ChatMessage[]) => {
    latest.current = next;
    setMessagesState(next);
  }, []);

  const patch = useCallback(
    (id: string, change: (m: ChatMessage) => ChatMessage) => commit(latest.current.map((m) => (m.id === id ? change(m) : m))),
    [commit],
  );

  const run = useCallback(
    async (history: ChatMessage[]) => {
      controller.current?.abort();
      const abort = new AbortController();
      controller.current = abort;
      const reply: ChatMessage = { id: uid(), role: "assistant", content: "", status: "streaming", createdAt: Date.now() };
      commit([...history, reply]);
      setStatus("streaming");
      setActivity(undefined);
      const started = Date.now();
      let reasoningEnd = 0;

      const apply = (chunk: ChatChunk) => {
        if (typeof chunk === "string" || chunk.type === "text") {
          const text = typeof chunk === "string" ? chunk : chunk.text;
          if (!reasoningEnd) reasoningEnd = Date.now();
          setActivity(undefined);
          patch(reply.id, (m) => ({ ...m, content: m.content + text }));
        } else if (chunk.type === "reasoning") {
          patch(reply.id, (m) => ({ ...m, reasoning: (m.reasoning ?? "") + chunk.text }));
        } else if (chunk.type === "status") {
          setActivity(chunk.text);
        } else if (chunk.type === "step") {
          patch(reply.id, (m) => {
            const steps = m.steps ?? [];
            const at = steps.findIndex((s) => s.id === chunk.step.id);
            return { ...m, steps: at < 0 ? [...steps, chunk.step] : steps.map((s, i) => (i === at ? { ...s, ...chunk.step } : s)) };
          });
        } else if (chunk.type === "part") {
          patch(reply.id, (m) => {
            const parts = m.parts ?? [];
            const at = parts.findIndex((x) => x.id === chunk.part.id);
            if (at < 0) return { ...m, parts: [...parts, chunk.part] };
            return { ...m, parts: parts.map((x, i) => (i === at ? { ...x, ...chunk.part, data: { ...x.data, ...chunk.part.data } } : x)) };
          });
        } else if (chunk.type === "sources") {
          patch(reply.id, (m) => ({ ...m, sources: [...(m.sources ?? []), ...chunk.sources] }));
        } else if (chunk.type === "followUps") {
          patch(reply.id, (m) => ({ ...m, followUps: chunk.followUps }));
        } else if (chunk.type === "error") {
          throw new Error(chunk.message);
        }
      };

      try {
        const result = respond(history, { signal: abort.signal });
        if (typeof (result as AsyncIterable<ChatChunk>)[Symbol.asyncIterator] === "function") {
          for await (const chunk of result as AsyncIterable<ChatChunk>) {
            if (abort.signal.aborted) break;
            apply(chunk);
          }
        } else {
          apply(await (result as Promise<string>));
        }
        patch(reply.id, (m) => ({
          ...m,
          status: abort.signal.aborted ? "stopped" : "done",
          reasoningMs: m.reasoning ? (reasoningEnd || Date.now()) - started : undefined,
        }));
      } catch (error) {
        if (abort.signal.aborted) {
          patch(reply.id, (m) => ({ ...m, status: "stopped" }));
        } else {
          onError?.(error);
          patch(reply.id, (m) => ({ ...m, status: "error", error: error instanceof Error ? error.message : String(error) }));
        }
      } finally {
        if (controller.current === abort) {
          controller.current = null;
          setStatus("idle");
          setActivity(undefined);
          onFinish?.(latest.current);
        }
      }
    },
    [respond, commit, patch, onError, onFinish],
  );

  const send = useCallback(
    (text: string, attachments?: Attachment[]) => {
      const trimmed = text.trim();
      if (!trimmed && !attachments?.length) return;
      const user: ChatMessage = { id: uid(), role: "user", content: trimmed, attachments, status: "done", createdAt: Date.now() };
      void run([...latest.current, user]);
    },
    [run],
  );

  const stop = useCallback(() => controller.current?.abort(), []);

  const retry = useCallback(() => {
    const list = latest.current;
    const lastUser = list.map((m) => m.role).lastIndexOf("user");
    if (lastUser < 0) return;
    void run(list.slice(0, lastUser + 1));
  }, [run]);

  const edit = useCallback(
    (id: string, text: string) => {
      const list = latest.current;
      const at = list.findIndex((m) => m.id === id);
      if (at < 0 || !text.trim()) return;
      void run([...list.slice(0, at), { ...list[at], content: text.trim(), createdAt: Date.now() }]);
    },
    [run],
  );

  const setFeedback = useCallback((id: string, feedback: "up" | "down" | undefined) => patch(id, (m) => ({ ...m, feedback })), [patch]);

  const clear = useCallback(() => {
    controller.current?.abort();
    commit([]);
  }, [commit]);

  return { messages, status, activity, send, stop, retry, edit, setFeedback, clear, setMessages: commit };
}
