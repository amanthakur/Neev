const wait = (ms, signal) => new Promise((resolve, reject) => {
    if (signal.aborted)
        return reject(signal.reason);
    const t = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
        clearTimeout(t);
        reject(signal.reason);
    }, { once: true });
});
/** A pretend AI for prototypes, demos and tests. It streams a reply word by word, with optional
 *  reasoning, steps and sources. Pass a function to choose the reply from the conversation. */
export function createMockResponder(reply, { speed = 18 } = {}) {
    return async function* mock(messages, { signal }) {
        const r = typeof reply === "function" ? reply(messages) : reply;
        for (const item of r.script ?? []) {
            if (typeof item === "object" && "wait" in item)
                await wait(item.wait, signal);
            else
                yield item;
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
        if (r.sources)
            yield { type: "sources", sources: r.sources };
        if (r.followUps)
            yield { type: "followUps", followUps: r.followUps };
        for (const word of r.text.split(/(?<=\s)/)) {
            yield word;
            await wait(speed, signal);
        }
    };
}
/** Connects to an endpoint that streams plain text back, which most AI SDKs can return. Keep your
 *  API keys on the server: this runs in the browser. */
export function textStreamResponder({ url, headers, body }) {
    return async function* stream(messages, { signal }) {
        const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json", ...headers },
            body: JSON.stringify({ ...body, messages: messages.map(({ role, content }) => ({ role, content })) }),
            signal,
        });
        if (!res.ok || !res.body)
            throw new Error(`The assistant could not answer (${res.status}). Try again in a moment.`);
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        for (;;) {
            const { done, value } = await reader.read();
            if (done)
                break;
            yield decoder.decode(value, { stream: true });
        }
    };
}
